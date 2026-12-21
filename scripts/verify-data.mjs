import { createHash } from "node:crypto";
import { createReadStream, existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
import { createGunzip } from "node:zlib";

function streamLines(filePath) {
  const base = createReadStream(filePath);
  const input = filePath.endsWith(".gz") ? base.pipe(createGunzip()) : base;
  if (filePath.endsWith(".gz")) {
    base.on("error", (err) => input.destroy(err));
  }
  return createInterface({ input, crlfDelay: Infinity });
}

function sha256File(filePath) {
  const raw = readFileSync(filePath);
  return { bytes: raw.length, sha256: createHash("sha256").update(raw).digest("hex") };
}

export async function verifyWorldHistoryDir(dataDir) {
  const issues = [];
  const manifestPath = join(dataDir, "manifest.json");
  if (!existsSync(manifestPath)) {
    return { ok: false, issues: ["Missing manifest.json"] };
  }
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));

  // 1. Verify file existence, SHA-256, bytes, and line counts against manifest
  for (const ds of manifest.datasets) {
    for (const out of ds.outputs) {
      const fullPath = join(dataDir, out.path);
      if (!existsSync(fullPath)) {
        issues.push(`Missing output file: ${out.path}`);
        continue;
      }
      const actual = sha256File(fullPath);
      if (actual.bytes !== out.bytes || actual.sha256 !== out.sha256) {
        issues.push(`Hash/size mismatch on ${out.path}: expected ${out.sha256} (${out.bytes}), got ${actual.sha256} (${actual.bytes})`);
      }

      let rowCount = 0;
      let headerCols = -1;
      try {
        const rl = streamLines(fullPath);
        for await (const line of rl) {
          if (line.length === 0) continue;
          const cols = line.split("\t").length;
          if (headerCols === -1) {
            headerCols = cols;
          } else {
            rowCount += 1;
            if (cols !== headerCols) {
              issues.push(`Column count mismatch in ${out.path} row ${rowCount}: expected ${headerCols}, got ${cols}`);
              if (issues.length > 50) break;
            }
          }
        }
      } catch (err) {
        issues.push(`Failed reading ${out.path}: ${err instanceof Error ? err.message : String(err)}`);
        continue;
      }

      if (rowCount !== out.rowCount) {
        issues.push(`Row count mismatch in ${out.path}: expected ${out.rowCount}, got ${rowCount}`);
      }
    }
  }

  // 2. Verify counts.json & referential integrity when full files are present
  const countsPath = join(dataDir, "counts.json");
  const gnCandPath = join(dataDir, "geonames-history-candidates.tsv.gz");
  const gnTargPath = join(dataDir, "geonames-history-targets.tsv.gz");
  const gnisVarPath = join(dataDir, "gnis-variant-attestations.tsv.gz");
  const gnisOffPath = join(dataDir, "gnis-variant-lookup-official.tsv.gz");

  if (existsSync(countsPath) && existsSync(gnCandPath) && existsSync(gnTargPath)) {
    try {
      const counts = JSON.parse(readFileSync(countsPath, "utf8"));
      const targetIds = new Set();
      const tRl = streamLines(gnTargPath);
      let tHdr = true;
      for await (const line of tRl) {
        if (!line) continue;
        if (tHdr) { tHdr = false; continue; }
        const id = line.split("\t")[0];
        if (targetIds.has(id)) issues.push(`Duplicate geonames_id in targets: ${id}`);
        targetIds.add(id);
      }

      let historicFlag = 0;
      let datedUnverified = 0;
      let fr1793 = 0;
      let unlinkedGn = 0;
      const seenAltIds = new Set();
      const cRl = streamLines(gnCandPath);
      let cHdr = true;
      for await (const line of cRl) {
        if (!line) continue;
        if (cHdr) { cHdr = false; continue; }
        const cols = line.split("\t");
        const altId = cols[0];
        const gnId = cols[1];
        const policy = cols[10];
        if (seenAltIds.has(altId)) issues.push(`Duplicate alternate_id: ${altId}`);
        seenAltIds.add(altId);
        if (policy === "historic_flag") historicFlag += 1;
        else if (policy === "dated_alias_unverified_history") datedUnverified += 1;
        else if (policy === "fr_1793_attestation") fr1793 += 1;
        if (!targetIds.has(gnId)) unlinkedGn += 1;
      }

      if (historicFlag !== counts.historic_flag) issues.push(`historic_flag mismatch: ${historicFlag} !== ${counts.historic_flag}`);
      if (datedUnverified !== counts.dated_alias_unverified_history) issues.push(`dated_alias mismatch: ${datedUnverified} !== ${counts.dated_alias_unverified_history}`);
      if (fr1793 !== counts.fr_1793_attestation) issues.push(`fr_1793 mismatch: ${fr1793} !== ${counts.fr_1793_attestation}`);
      if (unlinkedGn !== counts.unlinked_geonames_ids) issues.push(`unlinked_geonames_ids mismatch: ${unlinkedGn} !== ${counts.unlinked_geonames_ids}`);
    } catch (err) {
      issues.push(`GeoNames cross-check failed: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  if (existsSync(countsPath) && existsSync(gnisVarPath) && existsSync(gnisOffPath)) {
    try {
      const counts = JSON.parse(readFileSync(countsPath, "utf8"));
      const offIds = new Set();
      const oRl = streamLines(gnisOffPath);
      let oHdr = true;
      for await (const line of oRl) {
        if (!line) continue;
        if (oHdr) { oHdr = false; continue; }
        const id = line.split("\t")[0];
        offIds.add(id);
      }

      let varRows = 0;
      const unlinkedGnis = new Set();
      const vRl = streamLines(gnisVarPath);
      let vHdr = true;
      for await (const line of vRl) {
        if (!line) continue;
        if (vHdr) { vHdr = false; continue; }
        const id = line.split("\t")[0];
        varRows += 1;
        if (!offIds.has(id)) unlinkedGnis.add(id);
      }
      if (varRows !== counts.gnis_variant_attestation_rows) {
        issues.push(`gnis_variant_attestation_rows mismatch: ${varRows} !== ${counts.gnis_variant_attestation_rows}`);
      }
      if (unlinkedGnis.size !== counts.gnis_variant_ids_without_official_name) {
        issues.push(`gnis unlinked count mismatch: ${unlinkedGnis.size} !== ${counts.gnis_variant_ids_without_official_name}`);
      }
      const knownUnlinked = new Set((manifest.knownUnlinkedGnisIds ?? []).map((x) => x.featureId));
      for (const id of unlinkedGnis) {
        if (!knownUnlinked.has(id)) {
          issues.push(`Unexpected unlinked GNIS ID not in manifest.knownUnlinkedGnisIds: ${id}`);
        }
      }
    } catch (err) {
      issues.push(`GNIS cross-check failed: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  return { ok: issues.length === 0, issues };
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const dir = process.argv[2] ?? join(dirname(fileURLToPath(import.meta.url)), "..", "data");
  const result = await verifyWorldHistoryDir(dir);
  if (!result.ok) {
    console.error("Verification FAILED:", result.issues);
    process.exit(1);
  }
  console.log("Verification PASSED: all hashes, columns, row counts, and references match manifest.json and counts.json.");
}

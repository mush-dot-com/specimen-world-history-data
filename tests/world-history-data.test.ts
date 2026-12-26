import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { describe, it } from "node:test";
import { gzipSync } from "node:zlib";

import {
  formatGeonamesId,
  formatGnisId,
  WORLD_HISTORY_DATA_VERSION,
  WORLD_HISTORY_FILES,
} from "../src/index.js";
import {
  getWorldHistoryFilePath,
  listWorldHistoryDatasets,
  readCountryResearchSummary,
  readWorldHistoryCounts,
  readWorldHistoryManifest,
  readWorldHistoryProvenance,
} from "../src-node/index.js";

type VerifyFn = (dir: string) => Promise<{ ok: boolean; issues: string[] }>;

async function loadVerifyFn(): Promise<VerifyFn> {
  const url = pathToFileURL(resolve(process.cwd(), "scripts/verify-data.mjs")).href;
  const mod = (await import(url)) as { verifyWorldHistoryDir: VerifyFn };
  return mod.verifyWorldHistoryDir;
}

describe("specimen-world-history-data tests", () => {
  it("exposes manifest, dataset list, country summary, namespaced IDs, and zero coordinate columns", () => {
    assert.equal(WORLD_HISTORY_DATA_VERSION, "world-history-v3");
    assert.equal(formatGeonamesId("290466"), "geonames:290466");
    assert.equal(formatGnisId("1893566"), "gnis:1893566");

    for (const rel of Object.values(WORLD_HISTORY_FILES)) {
      assert.equal(existsSync(getWorldHistoryFilePath(rel)), true, `Missing ${rel}`);
    }
    const manifest = readWorldHistoryManifest();
    assert.equal(manifest.knownUnlinkedGnisIds[0]?.namespacedId, "gnis:1893566");
    assert.ok(listWorldHistoryDatasets().length >= 9);

    const summary = readCountryResearchSummary();
    assert.equal(summary.totalCountries, 252);
    assert.ok(summary.withNationalEventTable > 0);
    assert.ok(summary.withoutNationalEventTable > 0);

    const counts = readWorldHistoryCounts();
    assert.equal(counts.historic_flag, 42474);
    assert.equal(counts.unlinked_geonames_ids, 0);
    assert.ok(readWorldHistoryProvenance()["geonames.zip"]?.sha256);
  });

  it("detects corrupted gzip, missing reference, and 1-line tampered file in verifyWorldHistoryDir", async () => {
    const tmp = mkdtempSync(join(tmpdir(), "wh-verify-"));
    try {
      const candTsv =
        "alternate_id\tgeonames_id\tlanguage\tattested_name\tpreferred\tshort\tcolloquial\thistoric_flag\tfrom_verbatim\tto_verbatim\tpolicy\n" +
        "1\t999\ten\tOld Town\t\t\t\t1\t1900\t1920\thistoric_flag\n";
      const targTsv =
        "geonames_id\tcurrent_index_name\tupstream_current_country_code\tfeature_class\tfeature_code\tadmin1\tadmin2\n" +
        "100\tNew Town\tJP\tP\tPPL\t01\t\n";

      const candGz = gzipSync(Buffer.from(candTsv, "utf8"));
      const targGz = gzipSync(Buffer.from(targTsv, "utf8"));
      writeFileSync(join(tmp, "geonames-history-candidates.tsv.gz"), candGz);
      writeFileSync(join(tmp, "geonames-history-targets.tsv.gz"), targGz);
      writeFileSync(
        join(tmp, "counts.json"),
        JSON.stringify({
          historic_flag: 1,
          dated_alias_unverified_history: 0,
          fr_1793_attestation: 0,
          unlinked_geonames_ids: 0,
        }),
      );
      writeFileSync(
        join(tmp, "manifest.json"),
        JSON.stringify({
          schemaVersion: "0.2.0",
          dataVersion: "synthetic-test",
          knownUnlinkedGnisIds: [],
          datasets: [
            {
              datasetId: "syn",
              outputs: [
                {
                  path: "geonames-history-candidates.tsv.gz",
                  rowCount: 1,
                  bytes: candGz.length,
                  sha256: createHash("sha256").update(candGz).digest("hex"),
                },
                {
                  path: "geonames-history-targets.tsv.gz",
                  rowCount: 1,
                  bytes: targGz.length,
                  sha256: createHash("sha256").update(targGz).digest("hex"),
                },
              ],
            },
          ],
        }),
      );

      const verifyWorldHistoryDir = await loadVerifyFn();
      // Missing reference geonames_id 999 -> must fail
      const missingRef = await verifyWorldHistoryDir(tmp);
      assert.equal(missingRef.ok, false);
      assert.ok(missingRef.issues.some((i: string) => i.includes("unlinked_geonames_ids")));

      // Tamper 1 byte -> hash mismatch
      writeFileSync(join(tmp, "geonames-history-candidates.tsv.gz"), Buffer.from("not-gzip"));
      const corrupt = await verifyWorldHistoryDir(tmp);
      assert.equal(corrupt.ok, false);
      assert.ok(corrupt.issues.some((i: string) => i.includes("Hash/size mismatch")));
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  });

  it("issue #1: includes linked quickstart and ensures all relative README links are packaged", () => {
    const pkg = JSON.parse(readFileSync(resolve(process.cwd(), "package.json"), "utf8")) as {
      files?: string[];
    };
    const patterns = pkg.files ?? [];
    assert.equal(patterns.includes("examples/quickstart.mjs"), true, "package.json files must include examples/quickstart.mjs");
    assert.equal(patterns.includes("examples"), false, "do not broaden package.json files to the whole examples directory");
    assert.equal(existsSync(resolve(process.cwd(), "examples/quickstart.mjs")), true);

    const isPackaged = (relPath: string): boolean => {
      const normalized = relPath.replace(/^\.\//, "");
      if (["LICENSE", "README.md", "package.json"].includes(normalized)) return true;
      return patterns.some((pat) => {
        const clean = pat.replace(/^\.\//, "").replace(/\/$/, "");
        if (clean === normalized) return true;
        if (clean.includes("*")) {
          const escaped = clean.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, "[^/]*");
          return new RegExp(`^${escaped}$`).test(normalized);
        }
        return normalized.startsWith(`${clean}/`);
      });
    };

    const broken: string[] = [];
    for (const readme of ["README.md", "README.ja.md"]) {
      const full = resolve(process.cwd(), readme);
      if (!existsSync(full)) continue;
      const text = readFileSync(full, "utf8");
      for (const match of text.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)) {
        const rawTarget = (match[1] ?? "").trim();
        if (!rawTarget || /^(?:https?:|mailto:|#)/i.test(rawTarget)) continue;
        const target = rawTarget.split("#")[0] ?? "";
        if (!target) continue;
        if (!existsSync(resolve(process.cwd(), target)) || !isPackaged(target)) {
          broken.push(`${readme} -> ${target}`);
        }
      }
    }
    assert.deepEqual(broken, [], `Unpackaged or missing README link targets: ${broken.join(", ")}`);
  });
});

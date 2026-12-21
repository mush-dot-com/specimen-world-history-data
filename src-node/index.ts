import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import {
  WORLD_HISTORY_FILES,
  type CountryResearchSummary,
  type WorldHistoryCounts,
  type WorldHistoryDatasetEntry,
  type WorldHistoryManifest,
} from "../src/index.js";

const MODULE_DIR = dirname(fileURLToPath(import.meta.url));
const DEFAULT_DATA_DIR = resolve(MODULE_DIR, "..", "..", "data");

export function getWorldHistoryDataDir(): string {
  return DEFAULT_DATA_DIR;
}

export function getWorldHistoryFilePath(relativePath: string): string {
  return join(DEFAULT_DATA_DIR, relativePath);
}

export function readWorldHistoryManifest(): WorldHistoryManifest {
  return JSON.parse(
    readFileSync(getWorldHistoryFilePath(WORLD_HISTORY_FILES.manifest), "utf8"),
  ) as WorldHistoryManifest;
}

export function listWorldHistoryDatasets(): readonly WorldHistoryDatasetEntry[] {
  return readWorldHistoryManifest().datasets;
}

export function readWorldHistoryCounts(): WorldHistoryCounts {
  return JSON.parse(
    readFileSync(getWorldHistoryFilePath(WORLD_HISTORY_FILES.counts), "utf8"),
  ) as WorldHistoryCounts;
}

export function readWorldHistoryProvenance(): Readonly<
  Record<string, Readonly<{ sha256: string; bytes: number }>>
> {
  return JSON.parse(
    readFileSync(getWorldHistoryFilePath(WORLD_HISTORY_FILES.inputProvenance), "utf8"),
  ) as Record<string, { sha256: string; bytes: number }>;
}

/**
 * Lightweight summary from country-research-status.tsv without loading multi-MB .gz datasets.
 */
export function readCountryResearchSummary(): CountryResearchSummary {
  const text = readFileSync(
    getWorldHistoryFilePath(WORLD_HISTORY_FILES.countryResearchStatus),
    "utf8",
  );
  const lines = text.split(/\r?\n/).filter((l) => l.length > 0).slice(1);
  let withLinkedGeonamesCandidates = 0;
  let withNationalEventTable = 0;
  let withoutNationalEventTable = 0;
  for (const line of lines) {
    const cols = line.split("\t");
    if (Number(cols[2] ?? 0) > 0) withLinkedGeonamesCandidates += 1;
    if ((cols[3] ?? "") === "no_national_event_table_included") {
      withoutNationalEventTable += 1;
    } else {
      withNationalEventTable += 1;
    }
  }
  return Object.freeze({
    totalCountries: lines.length,
    withLinkedGeonamesCandidates,
    withNationalEventTable,
    withoutNationalEventTable,
  });
}

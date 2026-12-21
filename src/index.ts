export const WORLD_HISTORY_DATA_VERSION = "world-history-v3";

export const WORLD_HISTORY_FILES = Object.freeze({
  readme: "README.md",
  manifest: "manifest.json",
  counts: "counts.json",
  inputProvenance: "input-provenance.json",
  countryResearchStatus: "country-research-status.tsv",
  geonamesHistoryCandidates: "geonames-history-candidates.tsv.gz",
  geonamesHistoryTargets: "geonames-history-targets.tsv.gz",
  gnisVariantAttestations: "gnis-variant-attestations.tsv.gz",
  gnisVariantLookupOfficial: "gnis-variant-lookup-official.tsv.gz",
  reviewedExamples: "evidence/v1/reviewed-examples.tsv",
  inseeCommunes: "evidence/v1/v_mvt_commune_2026.tsv",
  inseeCountries: "evidence/v1/v_pays_et_territoire_depuis_1943.tsv",
  swissBfsMutations: "evidence/v2/ch-bfs-mutation-edges.tsv",
  jpHistoricCities: "evidence/v2/jp-geonlp-historic-city-names.tsv.gz",
  usGnisHistoricalFeatures: "evidence/v2/us-gnis-historical-features.tsv.gz",
});

export type EvidenceCategory =
  | "candidate"
  | "attested_variant"
  | "official_change"
  | "modern_reference";

export type DateSemantics =
  | "valid_period"
  | "effective_date"
  | "effective_date_or_cog_usage_period"
  | "publication_or_db_record_date_not_rename_date"
  | "db_record_date_not_rename_date"
  | "current_index_snapshot"
  | "upstream_verbatim_period_or_unknown"
  | "unknown";

export type WorldHistoryOutputFile = Readonly<{
  path: string;
  rowCount: number;
  bytes: number;
  sha256: string;
}>;

export type WorldHistoryDatasetEntry = Readonly<{
  datasetId: string;
  version: string;
  evidenceCategory: EvidenceCategory;
  dateSemantics: DateSemantics;
  sourceUrl: string | null;
  retrievedAt: string | null;
  retrievedAtNote: string;
  inputs: readonly Readonly<{ file: string; bytes: number; sha256: string }>[];
  processingSteps: readonly string[];
  licenseUrl: string | null;
  requiredAttribution: string;
  redistributionStatus: string;
  outputs: readonly WorldHistoryOutputFile[];
}>;

export type WorldHistoryManifest = Readonly<{
  schemaVersion: string;
  dataVersion: string;
  knownUnlinkedGnisIds: readonly Readonly<{
    namespacedId: string;
    featureId: string;
    variantName: string;
    reason: string;
  }>[];
  datasets: readonly WorldHistoryDatasetEntry[];
}>;

export type WorldHistoryCounts = Readonly<{
  historic_flag: number;
  dated_alias_unverified_history: number;
  fr_1793_attestation: number;
  distinct_geonames_alias_target_ids: number;
  unlinked_geonames_ids: number;
  geonames_country_codes_with_linked_candidates: number;
  gnis_other_source_rows: number;
  gnis_variant_attestation_rows: number;
  gnis_ids_with_variant_rows: number;
  gnis_variant_ids_with_official_name: number;
  gnis_variant_ids_without_official_name: number;
}>;

export type CountryResearchSummary = Readonly<{
  totalCountries: number;
  withLinkedGeonamesCandidates: number;
  withNationalEventTable: number;
  withoutNationalEventTable: number;
}>;

export function formatGeonamesId(id: string): string {
  return `geonames:${id}`;
}

export function formatGnisId(id: string): string {
  return `gnis:${id}`;
}

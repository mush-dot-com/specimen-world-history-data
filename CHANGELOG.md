# Changelog

## 0.2.1

- Include the linked quickstart example in the package and test README links.

## 0.2.0 (2026-12-21)
- Added `data/manifest.json` with exact SHA-256, bytes, row counts, license URLs, attribution, evidence category, date semantics, and known unlinked GNIS ID (`gnis:1893566` / `Beaver Mountains`).
- Added `scripts/verify-data.mjs` (`npm run verify:data`) for streaming verification of hashes, column counts, row counts, referential integrity, and `counts.json`.
- Added lightweight metadata APIs (`readWorldHistoryManifest`, `listWorldHistoryDatasets`, `readCountryResearchSummary`, `formatGeonamesId`, `formatGnisId`).
- Added `files` allowlist, `engines`, bilingual README, and CI workflow.

## 0.1.0 (2026-12-21)
- Initial extraction from `specimen-locality-kit`.

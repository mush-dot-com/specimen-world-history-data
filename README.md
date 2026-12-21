# specimen-world-history-data

Trace historical place names with dated evidence, aliases and original sources. Compare GeoNames, GNIS, INSEE, Swiss and Japanese records.

[Interactive demo](https://mush-dot-com.github.io/specimen-world-history-data/) · [Download v0.2.0](https://github.com/mush-dot-com/specimen-world-history-data/releases/tag/v0.2.0) · [Related project](https://github.com/mush-dot-com/specimen-locality-kit)

## Install from GitHub · Node.js 20+

```sh
npm install https://github.com/mush-dot-com/specimen-world-history-data/releases/download/v0.2.0/specimen-world-history-data-0.2.0.tgz
```

From a source checkout run `npm ci`, `npm run typecheck` and `npm test`. Keep sensitive collecting sites out of public issues.

[MIT for original code](LICENSE) · [Data sources and terms](DATA-SOURCES-AND-LICENSES.md) · [Notices](THIRD-PARTY-LICENSES.md)


**JA** — 世界の旧地名検索データパック `world-history-v3`（GeoNames 旧名 / USGS GNIS / 仏 INSEE / スイス BFS / 日本 GeoNLP / 一次検証例）と `manifest.json`・整合性検査スクリプトを提供するデータ専用 OSS パッケージ。  
**EN** — Standalone historical place-name data pack (`world-history-v3`) with provenance `manifest.json`, lightweight metadata APIs, and streaming integrity verification (`verify-data.mjs`).

## 主なAPI / Key APIs
- `readWorldHistoryManifest()` / `listWorldHistoryDatasets()` — 全件展開せず出典・版・利用条件・加工手順を表示
- `readCountryResearchSummary()` — 国別収録状況サマリー
- `readWorldHistoryCounts()` — 既存互換の集計読込
- `formatGeonamesId(id)` / `formatGnisId(id)` — 名前空間付き ID 生成

## 注意 / Important Notes
- 既知の公式名未照合 GNIS ID: **`gnis:1893566`**（`Beaver Mountains`）。現在名は捏造しません。
- 刊行日・DB 登録日・COG 使用期間を法的改名日として解釈しないでください。
- 行数は固有地名数と同一ではありません。
- 巨大な原資料はブラウザ必須依存にしないでください。

## コマンド / Commands (PowerShell)
```powershell
npm ci
npm run typecheck
npm run build
npm test
npm run verify:data
npm pack --dry-run --json
```

## 変更履歴・ライセンス
- [CHANGELOG.md](./CHANGELOG.md) / [THIRD-PARTY-LICENSES.md](./THIRD-PARTY-LICENSES.md) / [DATA-SOURCES-AND-LICENSES.md](./DATA-SOURCES-AND-LICENSES.md)

## Data credits

Derived from [GeoNames](https://www.geonames.org/export/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). BioLabeler selected and restructured records, omitting coordinates. Retain attribution, license links and modification notices when reusing these data. No endorsement is implied.

- United States Geological Survey, GNIS, [geographic names](https://www.usgs.gov/us-board-on-geographic-names/download-gnis-data). Selected historical features and variant attestations.
- Source : Insee, Code officiel géographique 2026, [Licence Ouverte 2.0](https://www.etalab.gouv.fr/licence-ouverte-open-licence/). Selected event and territory tables converted to TSV.
- Swiss Federal Statistical Office (BFS), [historical municipality register](https://opendata.swiss/en/dataset/historisiertes-gemeindeverzeichnis-der-schweiz), mutation records 1960–2025, transformed into links.
- Japan — GeoNLP, NIHU, CODH/NII and Heibonsha. 『日本歴史地名大系』行政地名変遷データセット（CODH作成） [doi:10.20676/00000449](https://doi.org/10.20676/00000449). Selected names, identifiers and links, reformatted for lookup. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See [source-by-source credits](data/evidence/v2/README.md).

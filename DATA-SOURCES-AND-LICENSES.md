# DATA-SOURCES-AND-LICENSES.md

本パッケージは `01-Specimen-Locality-World-History-v3.zip` の全 26 ファイルを [`data/`](./data/) に保持します。ライセンス・加工記録・ハッシュ指紋は以下を参照してください（コードのライセンスとは別管理）。

- [`data/README.md`](./data/README.md)（GeoNames CC BY 4.0、USGS GNIS 帰属）
- [`data/evidence/v1/README.md`](./data/evidence/v1/README.md)（INSEE COG 2026 / Licence Ouverte 2.0）
- [`data/evidence/v2/README.md`](./data/evidence/v2/README.md)（スイス BFS open 条件、日本 GeoNLP CC BY 4.0、USGS GNIS）
- [`data/input-provenance.json`](./data/input-provenance.json)

## Data credits

Derived from [GeoNames](https://www.geonames.org/export/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). BioLabeler selected and restructured records, omitting coordinates. Retain attribution, license links and modification notices when reusing these data. No endorsement is implied.

- United States Geological Survey, GNIS, [geographic names](https://www.usgs.gov/us-board-on-geographic-names/download-gnis-data). Selected historical features and variant attestations.
- Source : Insee, Code officiel géographique 2026, [Licence Ouverte 2.0](https://www.etalab.gouv.fr/licence-ouverte-open-licence/). Selected event and territory tables converted to TSV.
- Swiss Federal Statistical Office (BFS), [historical municipality register](https://opendata.swiss/en/dataset/historisiertes-gemeindeverzeichnis-der-schweiz), mutation records 1960–2025, transformed into links.
- Japan — GeoNLP, NIHU, CODH/NII and Heibonsha. 『日本歴史地名大系』行政地名変遷データセット（CODH作成） [doi:10.20676/00000449](https://doi.org/10.20676/00000449). Selected names, identifiers and links, reformatted for lookup. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See [source-by-source credits](data/evidence/v2/README.md).

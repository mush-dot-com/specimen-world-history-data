# 世界の旧地名検索 v3 | 世界索引＋根拠資料

**実測**：GeoNamesの歴史フラグ 42,474、革命期タグ 3,127、日付付きの未確認異名 4,650。候補ID 29,120件すべてを索引へ照合。GNIS 別名の出典付き行 268,031、地物ID 165,123件（公式名との未照合 1件）。

旧地名の候補を引き、原文を保ったまま現在名や後継の参考資料を出すためのOSS用。**候補資料と公式な変更記録は別テーブル**。同一地名IDや似た表記は、改名・合併・分割を証明しない。

## 今回追加・置換した世界レイヤー

- `geonames-history-candidates.tsv.gz`：GeoNamesの履歴フラグのある異名に加え、フランス革命期タグ、日付欄がある異名も取り込む。日付のあるだけのものを旧地名とは断定しない。郵便・空港・リンク・略称コードは、この用途から除外。年代の原表記を保つ。
- `geonames-history-targets.tsv.gz` と `geonames-coverage.tsv`：GeoNames IDで現在の索引名・現在の上流国コード・地物種別・行政コードへ結合。収録コード別に件数を数える。現在の国コードを当時の所属に写さない。
- `gnis-variant-attestations.tsv.gz` と `gnis-variant-lookup-official.tsv.gz`：米国GNISの別名記録と、同じGNIS IDの現在の公式名索引。別名の資料名・出典URI・刊行日を保持。刊行日やDB登録日は改名日ではない。同じ別名が複数の史料に出るので、行数＝固有地名数ではない。
- `evidence/`：前回までの公的資料と検証例。フランスINSEEの自治体変更と旧国名コード期間、スイスBFSの1960–2025自治体変更、日本の歴史地名索引、米国GNIS歴史地物、国別の出典表。前回のGeoNames旧名表はこの版を使い、重複読み込みしない。
- `country-research-status.tsv`：国と地域別に、**世界の旧名候補あり／なし**と、**同梱の公的な地域変更表あり／なし**を別管理。公的変更表がない国の候補が誤りという意味ではない。旧地名が存在しないという意味でもない。

## OSSへの取込み

候補探索は **原文＋年代＋親地域＋地物種別**。同じ出典のIDで索引を結合する。異なる出典のレコードを名前だけで統合しない。採集日が年・月のみならその精度のまま。有効期間が空なら無期限の事実にしない。同名、後継複数、資料なしは「要確認」で返す。現代名は別欄。原ラベルを書き換えたり、代表点・位置・旧境界を作ったりしない。出典に歴史的差別語があっても、自動補完・印刷推奨には載せない。

このデータで「ほぼどの国でも世界索引を参照できる」と表現してよいのは実測範囲内のみ。「ほぼどの旧地名でも正確に現代名へ変換」は未達。近現代の採集ラベルに効く次段階は、棚卸し表で取れていない国から、期間付きの国別官報や自治体台帳を足すこと。

## 再生成・権利

GeoNamesの [配布](https://download.geonames.org/export/dump/) から `allCountries.zip` を `geonames.zip`、`alternateNamesV2.zip` を `aliases.zip` として保存。GNISの [All Names National Text](https://www.usgs.gov/us-board-on-geographic-names/download-gnis-data) を `gnis-all.zip` として同じ入力フォルダへ置いて、`python build-history.py INPUT OUTPUT`。出典別に名前空間を残す。TSVはUTF-8で、公開されている地名資料のみ。採集座標や原ラベル画像は同梱しない。

- [GeoNames](https://www.geonames.org/export/)： [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。旧名などの選別、索引の結合、座標なしの列構成に加工。
- [USGS](https://www.usgs.gov/information-policies-and-instructions/copyrights-and-credits)：USGS作成のGNIS索引に帰属。第三者資料の引用画像・本文は同梱しない。参照URLは外部資料として扱う。
- 国別表は出典と利用条件の異なる資料。 `evidence/` の各READMEを残す。NGA GNSは [公開条件](https://geonames.nga.mil/geonames/GNSHome/welcome.html) を確認したが、今回取得できず未収録。ベトナム・フィリピンなど、資料の取得または再配布条件の確認が済んでいないものはリンクのまま保留。

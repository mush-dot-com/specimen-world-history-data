# 旧地名検索OSS | 世界データ追加パック v2

前回の世界版を**置き換えない**。国別ソースを追加する。表はUTF-8 TSV、.gzはgzip圧縮。現代名の候補を出すときも、原ラベルの地名・年代を変更しない。

| ファイル | 意味・扱い |
|---|---|
| ch-bfs-mutation-edges.tsv | スイス連邦統計局の1960–2025年の自治体変更。MutationNumber＋日付でグループ化し、Initial/Terminalの歴史コードで前後を分ける。同一イベントの複数行は正常。両側のStepを捨てず、廃止／分割／合併を代表1行にしない。ISOのdate列は元の日付文字列と別に追加。 |
| jp-geonlp-historic-city-names.tsv.gz | 日本の歴史市区町村名。bodyが名前の一部、suffixが別欄のことがある。例えばbody「札幌」とsuffix「市/」。すべてを機械的に連結せず、完全名・別名・郡・期間を見て候補を提示する。行政変更のイベント表ではない。 |
| jp-geonlp-premodern-names.tsv.gz | 日本の古地名語辞書。近現代ラベルの既定順位では後ろ。地名文献の索引で、候補の一致は同一場所・現代の境界・年代の証明ではない。 |
| jp-heibonsha-name-entries.tsv.gz | 『日本歴史地名大系』地名項目の名称索引。読み、分類、上位名を持つ。他の日本辞書と重なり得る。 |
| jp-tochigi-gunma-*.tsv | 栃木・群馬のGeoshape索引と、項目IDからの複数候補リンク。出典欄の年代は採集年代とは別。全47都道府県の変遷CSVと解釈しない。 |
| us-gnis-historical-features.tsv.gz | 米国USGS GNISの歴史地物。歴史地物は消失または元の機能を失った地物など。列の登録日・編集日は改名日でも消失日でもない。現代の後継は自動生成しない。 |
| regional-sources.md | 同梱していない国別資料と利用可否。 |
| counts.json | 表ごとの実測行数。相互に重なる索引を合計して「異なる地名の総数」と呼ばない。 |

**実測**：スイスの変更行 3,728件、米国GNISの歴史地物 26,299件、日本の歴史市区町村索引 16,756件・古地名 298,914件・地名項目 80,502件、栃木・群馬の変遷索引 3,611行とリンク 2,811行。

## 出典・加工

- スイス： [連邦統計局の公的な自治体履歴](https://opendata.swiss/en/dataset/historisiertes-gemeindeverzeichnis-der-schweiz)。[配布カタログの明示ライセンス](https://ckan.opendata.swiss/api/3/action/package_show?id=historisiertes-gemeindeverzeichnis-der-schweiz) と [openの利用条件](https://opendata.swiss/terms-of-use#terms_open)。取得時の [期間付きAPI](https://www.agvchapp.bfs.admin.ch/api/communes/mutations?includeTerritoryExchange=true&startPeriod=01-01-1960&endPeriod=31-12-2025)。全国レジストリ自体の始点と、同梱API照会の期間は別。
- 日本：GeoNLP/CODH/NIIの [歴史市区町村](https://geonlp.ex.nii.ac.jp/dictionary/geoshape-city/)、[NIHU歴史地名](https://geonlp.ex.nii.ac.jp/dictionary/nihu-placename/)、[平凡社刊『日本歴史地名大系』地名項目](https://geonlp.ex.nii.ac.jp/dictionary/geoshape-nrct/)、[行政地名変遷データセット（栃木・群馬）](https://geoshape.ex.nii.ac.jp/gch/)。各掲載の [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) に従い、出典・加工の明示を保持。出典ごとの名前空間を分ける。
- 米国： [USGS GNIS Historic Features](https://www.usgs.gov/us-board-on-geographic-names/download-gnis-data)（配布アーカイブ内テキストの日時：2026-11-02）。[USGSの著作権・帰属説明](https://www.usgs.gov/information-policies-and-instructions/copyrights-and-credits)。USGS作成の名称データを抽出。画像は同梱しない。出典を残す。
- 加工：区切りをTSVに統一、座標・住所・不要な自由記述を除外、元IDと日付表現は保持。国をまたいで名称文字列だけで結合しない。座標も後継地の境界形状も推定しない。表計算では文字列として読み込む。

## 実装チェック

旧地名の表示は「索引で見つかった」「史料に記載された」「行政変更の根拠あり」を区別する。スイスの多対多で最初の候補だけ保存しない、日本の都道府県が同じでも同名の村をまとめない、GNISの歴史地物に現在名を捏造しない。地域外・時代外は「この辞書では未確認」で返す。前回のUN・INSEE・GeoNamesの世界層と、この日米瑞の出典層を別に読ませる。

# 追加候補と、まだ同梱しない理由

| 地域 | 確認した資料 | 扱い |
|---|---|---|
| 日本 | [e-Stat廃置分合等情報](https://www.e-stat.go.jp/municipalities/cities/absorption-separation-of-municipalities), [CSV出力](https://www.e-stat.go.jp/help/municipalities/cities/absorption-separation-of-municipalities/-4-2), [規約](https://www.e-stat.go.jp/terms-of-use) | UIでCSV取得、施行日あり。安定した静的CSV未確認。次は3,507件と表示された現行検索の固定版を作る。 |
| ベトナム | [NSO新旧対応](https://danhmuchanhchinh.nso.gov.vn/TongHop.aspx), [直リンクXLSX](https://danhmuchanhchinh.nso.gov.vn/TAPTIN/BangChuyendoi%C4%90VHCmoi_cu_final.xlsx), [履歴検索](https://danhmuchanhchinh.nso.gov.vn/Lich_Su_Moi.aspx) | 公式の対応表。再配布条件が未確認、本体には同梱しない。2025年の施行・運用日を別々に持つ。 |
| フィリピン | [PSGC四半期資料](https://psa.gov.ph/classification/psgc), [2026年第3四半期変更表](https://psa.gov.ph/system/files/scd/PSGC-3Q-2026-Summary-of-Changes_0.xlsx) | 旧名・正名・法的根拠を確認可能。商用再配布未確認。Lambangan→Lambaganは資料上の訂正例であり2026年改名としない。 |
| 台湾 | [国史館台湾文献館](https://www.th.gov.tw/Epaper_Content/236/5559/) | 艋舺→萬華のような参照例を、同名地と区別。曖昧な記録は証拠を併記。 |
| カナダ | [CGNDB国別CSV](https://www.download-telecharger.services.geo.ca/pub/nrcan_rncan/vector/geobase_cgn_toponyme/prov_csv_eng/cgn_canada_csv_eng.zip), [仕様](https://www.download-telecharger.services.geo.ca/pub/nrcan_rncan/vector/geobase_cgn_toponyme/doc/GeoBase_cgn_en_Specifications.pdf) | 全国一括版は現行の承認済み名。旧承認名は別検索。決定日が古くても旧名を同梱しているとは解釈しない。 |
| チェコ | [RÚIAN履歴フィード](https://atom.cuzk.gov.cz/RUIAN-H-ZA-Z/RUIAN-H-ZA-Z.xml), [公式カタログ](https://data.gov.cz/zdroj/datov%C3%A9-sady/00025712/12bdc3f190043cf9eba67cea57063262) | 2012年以降の履歴配布候補。フィード・VFRを読み、コードと時点を保つ。 |
| ポーランド | [TERYT公開データ](https://eteryt.stat.gov.pl/eTeryt/rejestr_teryt/udostepnianie_danych/baza_teryt/uzytkownicy_indywidualni/pobieranie/pobieranie.aspx) | 自治体・集落の履歴別。差分は未変更列が空の場合があり、空欄で上書きしない。採用ファイルの利用条件確認が必要。 |
| スペイン | [INE自治体変遷](https://www.ine.es/intercensal/) | 全国検索は確認。地域ポータルのCSVをそのまま全国版とは呼ばない。 |
| 南アフリカ | [2026年改名官報](https://www.gov.za/sites/default/files/gcis_document/202602/54101gon7111.pdf) | 法的変更の根拠、全国を一括で引ける履歴ではない。官報ごとの行政レベルを明記。 |
| ケニア・ヨルダン | [UNGEGNケニア報告](https://unstats.un.org/unsd/ungegn/pubs/Bulletin/UNGEGN-bulletin-no.70.pdf#page=45)、[ヨルダン報告](https://unstats.un.org/unsd/ungegn/pubs/Bulletin/UNGEGN_Bulletin_no.67.pdf#page=22) | 国別基盤の現状確認。再配布できる全国の旧→現行変換表は未確認。 |
| 国連SALB | [国別入口](https://salb.un.org/en/data), [2026年版条件](https://salb.un.org/sites/default/files/2026-08/26-0292nve_annex_salb_eng_2026_final.pdf#page=2) | 提供されたADM1/ADM2変遷の比較用。標準条件の非商用制限があるため商用アプリの同梱から外す。 |

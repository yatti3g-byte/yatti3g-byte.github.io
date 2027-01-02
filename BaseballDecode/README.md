# BaseballDecode の語の足し方

用語データは部門ごとのファイルに分かれています。図の処理は `diagrams.js` です。
共通の決まりはリポジトリ直下の `DUGOUTTOOLS.md`（特に §2・§5・§6・§9）を見てください。

## ファイルの構成

- `index.html`：入口ページ（日本語）。画面の骨組みと、読みこむファイルの指定だけを持ちます
- `en/index.html`・`es/index.html`：入口ページ（英語・スペイン語）。日本語版と同じ骨組みで、`../app.css`・`../app.js`・`../diagrams.js`・`../data/*.js` を読みこみます（複製しません）
- `en/help.html`・`es/help.html`：使い方ページ（英語・スペイン語）
- `app.css`：このアプリだけの見た目の指定（`index.html` から読みこみます）
- `langs.js`：使える言語の一覧（`window.BD_LANGS`）。言語ごとの入口ページ・保存キーの接頭辞・ファイルの場所を1か所にまとめます。`app.js` と `lang-switch.js` はここから読みます
- `app.js`：日本語の画面の文言の対応表、状態、絞り込み、描画、詳細、共有などのプログラム（`index.html` から読みこみます。言語は入口ページの `<html lang>` で決まります）
- `lang-switch.js`：ヘッダー右上の言語の切りかえ（全言語のページ共通。`langs.js` の一覧から作ります）
- `data/terms-*.js`：用語データ（部門ごと。日本語）
- 日本語の言い方：カードの文は、カタカナの言い方（ピッチャー・キャッチャー・ショート・ランナー・バッター・ホームなど）にそろえます。公認野球規則の番号を示す文では、最初に出る所に正式名を添えます（例：ランナー（走者））。出典（`source`）の文は、規則の書き方のままにします。検索は、漢字の言い方（投手・走者など）でも当たります（`app.js` の `queryForms`）。（Issue #235・持ち主の決定 2027-01-02）
- `data/positioning.js`：判断の表「条件ごとの立ち位置（打つ前）」（`window.BD_POSITIONING`）。走者・アウトの数・試合の状況から、内野と外野の立ち位置と理由を引きます。シリーズで1か所だけに持ち、PlayRead もこのファイルを読みます。行の `terms` にある語のカードに出ます。行の id（`pp-001` など）は公開したら変えない・消さない。同じ条件に当てはまる行は1つだけにします（`tools/check/baseballdecode-positioning.test.js` が確かめます）。まだ訳していないので、日本語の入口ページだけが読みこみます。根拠の語の説明を直したときは、この表の理由の文も食いちがわないか確かめます
- `data/en/terms.js`・`data/es/terms.js`：英語・スペイン語の訳（`window.BD_TERMS_EN`・`window.BD_TERMS_ES`。id ごとに、訳した項目だけを置きます。id・部門・役割・layer・図の種類・added は日本語のデータを使い、訳がある語だけがその言語版に出ます）
- `data/en/ui.js`・`data/es/ui.js`：英語・スペイン語の画面の文言（key は日本語版とそろえます）
- `data/en/diagram-labels.js`・`data/es/diagram-labels.js`：英語・スペイン語の図の中の言葉（key は日本語版とそろえます）
- `GLOSSARY.md`：対訳用語集（日本語・英語・スペイン語）。訳すときはこの表の言い方にそろえ、表にない言葉を決めたら同じPRで表に足します
- `diagrams.js`：図の処理と、日本語の図の中の言葉の対応表
- `help.html`：使い方ページ

## 英語版の決まり

- note では英語版にある語だけを案内します。語を訳したときに、ほかの語の note の案内を足します。
- 題名の後ろの（ ）には、日本語の題名のうち、：や（ ）の前の名前だけをヘボン式ローマ字で書きます（長音は重ねない。「を」は o）。
- 日本語版に語を足すときは、英語版・スペイン語版も同じPRで足します（テストで、英語版・スペイン語版の語が日本語版の全語と一致することを確かめます）。
- 所有格・短縮形のアポストロフィは ’（U+2019）を使います。データの文字列は ' で囲んでいるので、まっすぐな ' を書くと文字列が壊れます。

## どのファイルに足すか

id の接頭辞に合わせたファイルの、配列の末尾に1語ぶんの項目を足します。

| 接頭辞 | 部門（category） | ファイル |
|---|---|---|
| `bat` | 打者 | `data/terms-bat.js` |
| `pit` | 投手 | `data/terms-pit.js` |
| `fld` | 守備 | `data/terms-fld.js` |
| `run` | 走塁 | `data/terms-run.js` |
| `pos` | 守備位置 | `data/terms-pos.js` |
| `tac` | 実戦戦術 | `data/terms-tac.js` |

各ファイルは次の形です。新しいファイルを作るときは、`index.html` の読みこみと
並べ直し（`BD_TERM_PREFIXES`）にも足してください。

```js
window.BD_TERMS = (window.BD_TERMS || []).concat([
{
id: 'bat-009',
added: '2026-12-15',
// …
}
]);
```

一覧の並びは「新しい順」（`added` の新しい順。同じ日は部門の順）と「分野順」
（部門の順 bat → pit → fld → run → pos → tac に id の番号順）を切りかえられます。
ファイルの中で置く場所は並びに影響しませんが、番号順に置いてください。

## id の決まり

- 形は `<接頭辞>-<3桁の番号>`（例：`bat-001`）。番号はその部門で使われていない次の番号にします。
- **公開したら id を変えない・消さない**（ほかのアプリやURL `#bat-001` から参照するため。DUGOUTTOOLS.md §2）。
語をやめるときも id は残し、内容の扱いを別途決めてください。

## 項目の一覧

### 必須

| 項目 | 中身 |
|---|---|
| `id` | 上の決まりの id。ほかの語と重ならないこと |
| `added` | その語を足した日（`'YYYY-MM-DD'`）。**新しい語を足すときは必ず入れる**。一覧の「新しい順」と、14日以内の「新」の印に使う |
| `layer` | `'L1'`（原理・原則）／`'L2'`（状況・戦術）／`'L3'`（個別技術・フォーム／球種） |
| `category` | 部門のコード。`'bat'`（打撃）／`'pit'`（投球）／`'fld'`（守備）／`'run'`（走塁）／`'pos'`（守備位置）／`'tac'`（戦術）。id の接頭辞とそろえる。画面の表示名は `app.js` の `CATEGORY_LABELS` から取る |
| `roles` | 関係する役割のコードの配列。`'batter'` は、その選手が自分で打つ・走る・コーチャーをするときに使う語にだけ付けます（相手の打者・走者を抑えるための語や、投手が主役の語には付けません）。`'pitcher'`（投手）・`'catcher'`（捕手）・`'first'`（一塁手）・`'second'`（二塁手）・`'third'`（三塁手）・`'short'`（遊撃手）・`'left'`（左翼手）・`'center'`（中堅手）・`'right'`（右翼手）・`'batter'`（打者・走者・コーチャー）から選ぶ。画面の表示名は `app.js` の `ROLE_LABELS` から取る |
| `title` | 指導の言葉そのもの |
| `symptoms` | 悩み・場面の配列（1つ以上）。**「痛い」「痛み」を含めない**（痛みから練習に案内しないため） |
| `translation` | 詳細のいちばん上「ひとことで」に出る、体の動きへの言いかえ。1〜3文。ほかの語への案内（「〜を見てください」「〜とは別の話です」）は書かず、`note` に書く |
| `why` | 「なぜ大事か」の文の配列 |
| `misconception` | よくある勘違い |
| `drill` | 処方箋ドリル。下の4項目を持つ |
| `drill.name` | ドリル名 |
| `drill.steps` | 手順の配列（1つ以上） |
| `drill.reps` | 回数・セット数 |
| `drill.goal` | できているかの目安 |
| `relatedIds` | 関連する語の id の配列。すべて実在する id にすること（空でもよい） |

### 任意

| 項目 | 中身 |
|---|---|
| `theoryCompare` | 昔と今の考え方。`traditional`・`modern`・`verdict` の3項目 |
| `note` | ほかの語への案内や、似た言葉との違い。詳細の下の「あわせて読む」に小さく出る |
| `source` | 規則にかかわる語の出典。下の決まりを守る |
| `diagramType` | 図の種類。**なくてもよい**（あとから足せる）。あるときは `diagramCaption` も書く |
| `diagramCaption` | 図の説明文 |
| `links` | ほかのアプリへのリンク。下の書き方を見る |

## links の書き方

ほかのアプリの決まった場所へリンクするときだけ書きます。今あるのは TapScorebook のプレーへのリンクです。

```js
links: { tapscorebook: ['sacrifice-bunt'] },
```

- `tapscorebook` の配列には TapScorebook のプレーの id（例：`sacrifice-bunt`）を書きます。
詳細に「スコアの書き方（TapScorebook）」とプレー名のリンクが出ます。プレー名は `app.js` の
`TAP_SCOREBOOK_PLAY_NAMES` に、TapScorebook の詳細の見出しと同じ文で書いてください。
- TapScorebook のプレーの id も、公開したら変えない・消さない決まりです（DUGOUTTOOLS.md §2）。
- リンクがない語には `links` を書かないでください（欄が出ません）。

## 安全と出典の決まり

- 投手の語（`category: 'pit'` で `layer` が `L2` でない語）の詳細には、
「肩やひじに痛み・違和感がある選手は、フォームの練習をせず、投げるのをやめて
医療機関で診てもらってください。」が自動で出ます。本文に同じ文を書く必要はありません。
痛みのある選手に練習を勧める書き方はしないでください。
- 規則にかかわる語（本文に「ボーク」「インフィールドフライ」「タイムプレー」「規則」を
含む語。「不規則」は除く）には、`source` に出典と確認日を書きます。
例：`出典：公認野球規則 6.02(a)(2)・(3)。確認日 2026-12-14。大会独自の決まりにも注意。`
出典が確かめられないときは自分で作らず、`tools/check/allow.json` の
`baseballdecodeSourceAllow` に id と理由「出典の確認待ち（作者が確認する）」を書いてください。

## 図について

- 図はなくても出せます。`diagramType` がない語は、詳細で「図で見る」の欄が出ません。
- 図を足すときは、`diagrams.js` の `generateDiagramSVG`（左右2分割の比較図）か
`generateDiamondDiagram`（ダイヤモンド俯瞰図）に種類を足し、
`window.BD_DIAGRAM_TYPES` の一覧にも同じ名前を足してください。
一覧にない名前を `diagramType` に書くと、テストで失敗します（書きまちがい検出のため）。

### 図の言葉の決まり（新しい図）

将来の多言語化のため、新しい図は次の決まりに従います（今ある図は対象外です。
ただし守備位置は、今ある図も含め番号（1〜9）で描き、図の下に凡例を出します）。

- 図の中の言葉は、対応表 `DIAGRAM_LABELS` に置き、関数 `L(key)` で取ります。
日本語は `diagrams.js`、ほかの言語は `data/<言語>/diagram-labels.js` に置きます。
言語は入口ページの `<html lang>` で決まります。その言語の表にない key を使うと、日本語の文が出て、
`window.BD_DIAGRAM_MISSING_LABELS` に記録され、テストで失敗します。
- 図の中の文字は、選手の記号（`L('P')`、`L('SS')`、`L('R3')` など）と、
帯（badge）の短い言葉（全角12文字以内）だけにします。左右に並べる比べる図では、
見出し（`L('label.ng')`、`L('label.ok')`）と左右それぞれの短い言葉（全角12文字以内）だけにします。
図の中に日本語を直接書きません。
- 説明は図の中に書かず、語の `diagramCaption` に書きます。
- 決まりに従う図は、`window.BD_DIAGRAM_LABELED_TYPES` の一覧に入れます。
対応表は `window.BD_DIAGRAM_LABELS` として読めます。テストで、一覧の図の文字が
すべて対応表の値と一致することを確かめます。

## 画面の文言

画面の文言は対応表 `UI_STRINGS` から `t(key)` で取ります（多言語化の土台。DUGOUTTOOLS.md §13）。
日本語は `app.js`（日本語版の元のため）、ほかの言語は `data/<言語>/ui.js` に置きます。
言語は入口ページの `<html lang>` で決まり、その言語の表に key が無いときは、その key だけ日本語の文を出して記録します。静的なHTMLの
文言は `data-i18n`（aria-label は `data-i18n-aria`、placeholder は
`data-i18n-placeholder`）で指定し、起動時に表の値で上書きします。
HTMLには日本語を残すので、JavaScriptが動かなくても文言は消えません。
表にない key を使うと key がそのまま出て、`window.BD_UI_MISSING_STRINGS` に
記録され、テストで失敗します。絞り込みの「すべて」は部門・役割・レイヤーとも
コード `'all'` で保存し、コード化の前の保存値は読みこみ時に読みかえます。

## 足したら確かめること

`tools/check` で次を実行します（`npm run test` 全体でも同じテストが動きます）。

```sh
cd tools/check
npm run check
node --test baseballdecode-words.browser.test.js baseballdecode-counters.browser.test.js baseballdecode-search.browser.test.js baseballdecode-split.browser.test.js baseballdecode.browser.test.js bd-coachsync.browser.test.js cross-links.browser.test.js
```

- `baseballdecode-words.browser.test.js`：必須項目・id の重なり・`relatedIds` の実在・
痛みの語がないこと・規則語の出典・すべての語の詳細と図（描けない種類は失敗）・
安全の文・直接URL・カード共有を確かめます。
- `baseballdecode-counters.browser.test.js`：部門ボタンと理論トグルの候補数が
絞り込みを反映することと、「前進守備」「バント守備」の検索を確かめます。
- `baseballdecode-search.browser.test.js`：検索が題名だけでなくカード本文
（理由・よくある勘違い・理論比較・ドリルの手順と目安・図の説明・出典）にも当たることを確かめます。
- `baseballdecode-split.browser.test.js`：`data/` のファイルや `diagrams.js` を
読めなくしたときの、知らせと本文の表示を確かめます。
- `baseballdecode.browser.test.js`：当日チェックの日付の切り替わりを確かめます。
- `bd-coachsync.browser.test.js`：CoachSync へドリルを渡す動きを確かめます。
- `cross-links.browser.test.js`：ほかのアプリとの相互リンク（対応表どおりか、リンク先が実在するか）を確かめます。
- `baseballdecode-i18n.browser.test.js`：日本語以外の言語版を、`langs.js` の一覧で回して確かめます（全語が出ること、日本語が出ないこと、文言・図の言葉の欠けがないこと、図の文字が枠からはみ出さないこと、保存がその言語の接頭辞だけに書かれること）。言語ごとの決まりはテストの `LANG_RULES` の表に書きます。

## 新しい言語を足すとき

新しい言語を足すときの手順です。日本語の文言は `app.js`、日本語の図の言葉は
`diagrams.js` にあるため、その2つは触りません。訳す言葉は `GLOSSARY.md` にそろえます。

1. `langs.js` の一覧に1行足します（`code`・`label`・`segment`・入口ページ・保存キーの接頭辞・ファイルの場所）。
2. `data/<言語>/` に `terms.js`・`ui.js`・`diagram-labels.js` を作ります（英語版の `data/en/` と同じ形。画面の文言と図の言葉の key は日本語版とそろえます）。
3. `<言語>/` に入口ページ `index.html`・`help.html` を作ります（英語版の `en/` と同じ骨組みで、`../langs.js`・`../lang-switch.js`・`../data/<言語>/*.js`・`../diagrams.js`・`../app.js` を読みこみます。hreflang と og はその言語のものにします）。
4. `tools/check/baseballdecode-i18n.browser.test.js` の `LANG_RULES` に、その言語の決まりの行を書きます。まだ全語がそろっていない言語は `complete: false` とし、テストでは「出る語＝訳した語」「訳した語はすべて日本語版にある id」を確かめます。全語そろったら `complete: true` にして、日本語版の全語と一致することを確かめます。
5. まだ訳していない語は、その言語の一覧に出ません（訳がある語だけが出ます）。note では、その言語にある語だけを案内します。
6. `shared/series.js` の BaseballDecode の行、DUGOUTTOOLS.md §2、ポータルの言語の行、sitemap に、その言語を足します。

あわせて、375px幅と暗い画面で一覧と詳細を目で見て、横にはみ出さないことと
コンソールにエラーがないことを確かめてください（DUGOUTTOOLS.md §9）。

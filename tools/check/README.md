# tools/check：リリース前の確認（自動）

`DUGOUTTOOLS.md` §9 のリリース前の確認を、ブラウザ（Playwright の Chromium）とコードの読み取りで行います。PR と main への push のたびに GitHub Actions（`.github/workflows/check.yml`）で動き、結果はジョブのまとめ（Summary）に、ページ×項目の表で出ます。失敗が1つでもあるとジョブが失敗します。

## 手元で動かす

```sh
cd tools/check
npm ci                                # 初回だけ
npx playwright install chromium       # 初回だけ（Chromium を入れる）
npm run check                         # すべて
npm run check -- --page=/TapScore/    # 1ページだけ（何度でも指定できる）
npm run check -- --no-pages           # コードの確認だけ（ブラウザを使わない）
```

結果は画面と `tools/check/report.md`（Git には入れない）に出ます。

## GitHub Actions での動かし方

時間を短くするため、いくつかに分けて同時に動かします。必須の検査は、最後に結果をまとめる `check` だけです。

| ジョブ | 内容 | 文書だけのPR |
|---|---|---|
| `plan` | 文書だけの変更かを見る（`docs-only.mjs`）。コードと台帳の確認（`npm run check -- --no-pages`） | 動く |
| `pages` | 全ページをブラウザで開く確認（`npm run check`） | 動かさない |
| `test` | 自動テスト。3つに分ける（`npm run test -- --group=1/3` など） | 動かさない |
| `check` | 上の結果をまとめる | 動く |

- 「文書だけ」は、変えたファイルがすべて `.md` か Issue のひな形のとき。1つでもほかのファイルがあれば、すべて動かします。main への push では、いつもすべて動かします。
- PRでは `plan` の中で、更新日の直し忘れも見ます（`node check-updated.mjs`）。アプリのフォルダの中（`.md` を除く）を変えたのに、そのアプリの `data-updated` が、作業を始めた日より前だと失敗します。`shared/` だけの変更では求めません。
- テストを足したら `run-tests.mjs` の一覧に書きます。書き忘れると失敗します。

## 確かめること

対象のページは、直下の `sitemap.xml` からたどれるすべての URL です。リポジトリの直下をローカルのサーバーで、公開と同じパスで開きます。各ページを 375px と 1280px、明るい画面と暗い画面の4通りで、開いた直後の状態を調べます（ボタンを押したあとの画面や、開いた窓の中は見ません）。

| 種類 | 失敗にする | 警告にする |
|---|---|---|
| ページ | 読み込み時のコンソールのエラー・ページのエラー／横へのはみ出し（scrollWidth ＞ 画面の幅）／サイト内のリンク先が 200 でない／`<head>` の項目（下の表）がない・値がちがう／共通フッター（`#dt-series`）がない・空（ポータル以外）／文字と地のコントラストが基準未満（4.5:1、24px 以上の太字は 3:1）／実行時に使われた保存キーが §2 の接頭辞で始まらない | 押す所が 44px 未満（文の中のリンクは除く）／外部（CDN など）につながらなかった |
| コード | 外部のスクリプトに integrity・crossorigin がない／アクセス解析・広告のドメイン／日付を `toISOString()` から作っている（`split('T')[0]`・`slice(0,10)` など）／保存キーの文字列が §2 の接頭辞で始まらない | `localStorage.getItem`・`setItem`・`JSON.parse` が try の中にない |
| 台帳（`apps.json`） | 項目の抜け・重複・形のまちがい／DugoutToolsの名前・一言説明・URL・言語・並び順が、`DUGOUTTOOLS.md` §2 か `shared/series.js` とちがう／公開しているフォルダが台帳にない（シリーズの専用ページは `series` の `page`）／野球アプリのフォルダが `CLAUDE.md` の表か `.claude/rules/dugouttools.md` にない／ほかのリポジトリのアプリのURLが 404 | StudyDeskの一言説明などが、公開中の `series-nav.js` とちがう／公開中のページにつながらなかった |

- コントラストは、押せない状態の部品と §4 の例外（LINE の緑のボタン、チュートリアルのカード）を除きます。地が画像・グラデーションの文字は測れないので、件数だけ「参考」に出します。
- 保存キーの接頭辞は `DUGOUTTOOLS.md` §2 の表から読みます（アプリのフォルダごと）。新しいアプリを §2 に足せば、そのまま確かめられます。
- 言語版のあるアプリ（FormNote）は、URL の列と言語の列を同じ順番で1対1に対応させます（`/form-note/`＝`formnote-ja-`、`/form-note-en/`＝`formnote-en-`、`/form-note-es/`＝`formnote-es-`）。ほかの言語のキーを使うと失敗です。ただし、コードの中でページの言語によって切りかえる式（`'formnote-' + LANG + '-'`）は、式からはどの言語になるか決められないので、自分の言語の候補があればよしとし、実際に使われたキーを実行時の確認で1対1に見ます。
- 台帳の確認は `apps.mjs`、そのテストは `apps.test.js`。決まりは `BRAND.md` §6。公開中のページを見る確認は、`--no-pages` と `--page=` のときは行いません。
- 同じドメインの別のリポジトリ（`/ThinkTrace/` など）へのリンクは、公開中のページを見ます。
- 外部につながらない環境（手元の制限など）では、CDN の読み込みの失敗を警告にします。GitHub Actions ではつながるので、本当の失敗は失敗になります。

### `<head>` の確認（DUGOUTTOOLS.md §5）

どれも、ないときと値がちがうときに失敗にします。

| 項目 | 確かめる値 |
|---|---|
| `<html lang>` | あること |
| `meta charset` | utf-8 |
| `meta viewport` | `width=device-width` と `initial-scale=1` を含む（`viewport-fit=cover` などは足してよい）。`user-scalable=no`・`maximum-scale=1` で拡大を止めていない |
| `title`・`meta description` | あること |
| `meta theme-color` | あること |
| `og:type` | 使い方ページ（`help.html`）は `article`、ほかのページは `website` |
| `og:title`・`og:description` | あること |
| `og:url`・`link rel="canonical"` | sitemap に書いた自分の URL と同じ |
| `og:image` | このサイトの画像の URL で、その画像があること（200） |
| `og:image:width`・`og:image:height` | 1200・630 |
| `og:locale` | `lang` に合わせる：ja → `ja_JP`、en → `en_US`、es → `es_419` |
| `twitter:card` | `summary_large_image` |
| `link rel="icon"`（favicon）・`link rel="apple-touch-icon"` | あること |
| `link rel="alternate" hreflang`（言語版のあるアプリだけ） | ja・en・es・x-default の4つが、各言語の同じページを指す（x-default は ja）。余分な hreflang がない |

- 言語版のあるアプリと、言語ごとのフォルダは、§2 の表（URL の列と言語の列を同じ順番で対応）から読みます。
- `<head>` の中の**順番**は見ていません。

## 例外（allow.json）

直せない・直さない理由があるものは `allow.json` に**理由つき**で書きます。理由のない例外があると、確認は動きません。使われなくなった例外はまとめに出るので、消してください。

- `allow`：`check`（確認の種類）と、`page`（ページのパス）／`file`（ファイル）／`view`（表示）／`match`（メッセージに含まれる文字）で、当てはまる失敗・警告を除く。
  - `check` の値：`console`・`overflow`・`links`・`head`・`footer`・`contrast`・`storage-run`（実行時の保存キー）・`tap`・`integrity`・`tracking`・`iso-date`・`storage-key`・`try`
- `contrastExclude`：コントラストを測らない部品（CSS セレクタ）。§4 の例外だけを書く。

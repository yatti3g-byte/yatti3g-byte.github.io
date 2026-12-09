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

## 確かめること

対象のページは、直下の `sitemap.xml` からたどれるすべての URL です。リポジトリの直下をローカルのサーバーで、公開と同じパスで開きます。各ページを 375px と 1280px、明るい画面と暗い画面の4通りで、開いた直後の状態を調べます（ボタンを押したあとの画面や、開いた窓の中は見ません）。

| 種類 | 失敗にする | 警告にする |
|---|---|---|
| ページ | 読み込み時のコンソールのエラー・ページのエラー／横へのはみ出し（scrollWidth ＞ 画面の幅）／サイト内のリンク先が 200 でない／`<head>` の必須項目（title・description・og:title・og:description・og:url・og:image・canonical・favicon）がない、og:url と canonical が sitemap の自分の URL とちがう／共通フッター（`#dt-series`）がない・空（ポータル以外）／文字と地のコントラストが基準未満（4.5:1、24px 以上の太字は 3:1）／実行時に使われた保存キーが §2 の接頭辞で始まらない | 押す所が 44px 未満（文の中のリンクは除く）／外部（CDN など）につながらなかった |
| コード | 外部のスクリプトに integrity・crossorigin がない／アクセス解析・広告のドメイン／日付を `toISOString()` から作っている（`split('T')[0]`・`slice(0,10)` など）／保存キーの文字列が §2 の接頭辞で始まらない | `localStorage.getItem`・`setItem`・`JSON.parse` が try の中にない |

- コントラストは、押せない状態の部品と §4 の例外（LINE の緑のボタン、チュートリアルのカード）を除きます。地が画像・グラデーションの文字は測れないので、件数だけ「参考」に出します。
- 保存キーの接頭辞は `DUGOUTTOOLS.md` §2 の表から読みます（アプリのフォルダごと）。新しいアプリを §2 に足せば、そのまま確かめられます。
- 言語版のあるアプリ（FormNote）は、URL の列と言語の列を同じ順番で1対1に対応させます（`/form-note/`＝`formnote-ja-`、`/form-note-en/`＝`formnote-en-`、`/form-note-es/`＝`formnote-es-`）。ほかの言語のキーを使うと失敗です。ただし、コードの中でページの言語によって切りかえる式（`'formnote-' + LANG + '-'`）は、式からはどの言語になるか決められないので、自分の言語の候補があればよしとし、実際に使われたキーを実行時の確認で1対1に見ます。
- 同じドメインの別のリポジトリ（`/ThinkTrace/` など）へのリンクは、公開中のページを見ます。
- 外部につながらない環境（手元の制限など）では、CDN の読み込みの失敗を警告にします。GitHub Actions ではつながるので、本当の失敗は失敗になります。

## 例外（allow.json）

直せない・直さない理由があるものは `allow.json` に**理由つき**で書きます。理由のない例外があると、確認は動きません。使われなくなった例外はまとめに出るので、消してください。

- `allow`：`check`（確認の種類）と、`page`（ページのパス）／`file`（ファイル）／`view`（表示）／`match`（メッセージに含まれる文字）で、当てはまる失敗・警告を除く。
  - `check` の値：`console`・`overflow`・`links`・`head`・`footer`・`contrast`・`storage-run`（実行時の保存キー）・`tap`・`integrity`・`tracking`・`iso-date`・`storage-key`・`try`
- `contrastExclude`：コントラストを測らない部品（CSS セレクタ）。§4 の例外だけを書く。

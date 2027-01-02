# PitchCount

1球ずつタップして数える、少年野球の無料の球数カウンター。少年野球の現場で使える、無料・登録なしの道具 **DugoutTools** のひとつです。

- タップで1球ずつ数える（上限の8割で黄色、上限で赤。振動でも知らせる）
- 登板可否ボード：投手ごとに「今日あと何球」「次はいつ・何球投げられるか」
- 団体の球数ルールを選ぶだけ：学童（全軟連）、中学軟式（全軟連 少年部）、高校（高野連）、ボーイズ中学生の部、リトルリーグ（休養日つき）、自分で設定
- 試合の球数をLINEで共有
- AIに起用を相談：予定の試合と残り球数から、ChatGPT・Claudeなどに貼る相談文を作る
- 登録なし。データは端末のブラウザの中だけに保存

公開ページ：https://yatti3g-byte.github.io/PitchCount/（英語版：https://yatti3g-byte.github.io/PitchCount/en/ 。英語版のルールは Little League・Pitch Smart・自分で設定。スペイン語版：https://yatti3g-byte.github.io/PitchCount/es/ 。ルールは Little League・自分で設定）

## ファイル

- `index.html` アプリの入口（画面の土台と、各ファイルの読み込み）
- `app.css` 画面の見た目
- `app.js` アプリの動き（画面の文言は `UI_STRINGS.ja` と `t()`、ルールの表示の文と出典は `RULE_TEXT.ja`）
- `langs.js` 使える言語の一覧（日本語・英語・スペイン語）
- `data/en/ui.js` 英語の画面の文言、`data/en/rules.js` 英語版のルールの文と出典
- `data/es/ui.js`・`data/es/rules.js` スペイン語の画面の文言と、ルールの文と出典
- `en/index.html`・`en/help.html`・`en/og.jpg` 英語版の入口・使い方ページ・プレビュー画像
- `es/index.html`・`es/help.html`・`es/og.jpg` スペイン語版の入口・使い方ページ・プレビュー画像
- `I18N.md` 多言語化の計画
- `help.html` 使い方ページ
- `sw.js` 一度開いたら電波がなくても開けるようにする
- `og.jpg` リンクを共有したときのプレビュー画像
- `favicon.svg` ブラウザのタブのアイコン（DugoutToolsのロゴ。PitchCountは二塁が光る）
- `apple-touch-icon.png` iPhoneで「ホーム画面に追加」したときのアイコン
- `sitemap.xml` Google Search Console に登録するサイトマップ

## DugoutToolsのアプリ

少年野球の現場で使える、無料・登録なしの道具（一覧：https://yatti3g-byte.github.io/DugoutTools/）

- [TapScore](https://yatti3g-byte.github.io/TapScore/) 1球ずつタップして記録するスコアブック
- PitchCount 投げた球を1球ずつ記録し、制限まであと何球かを出す（このアプリ）
- [TapScorebook](https://yatti3g-byte.github.io/TapScorebook/) 迷ったプレーの記号と書き方を、場面から引けるガイド
- [CoachSync](https://yatti3g-byte.github.io/CoachSync/) 同時に進める練習メニューを組み立てる
- [BaseballDecode](https://yatti3g-byte.github.io/BaseballDecode/) 指導の言葉を、体の動きと練習に訳す野球用語辞典
- [PlayRead](https://yatti3g-byte.github.io/PlayRead/) 野球の状況判断や戦術を、シミュレーションで体験するアプリ
- [FormNote](https://yatti3g-byte.github.io/form-note/) 打撃・投球のフォームを、2画面比較・コマ送り・角度測定で確認
- [ShotFind](https://yatti3g-byte.github.io/ShotFind/) チームの試合写真から、わが子の写真を探す

DugoutToolsの応援：https://buymeacoffee.com/formnote

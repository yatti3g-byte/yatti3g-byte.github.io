# DugoutTools ポータル仕様 v21（2026-12-29）

直下の `index.html`（https://yatti3g-byte.github.io/）。DUGOUTTOOLS.md に従い、ここに書いたことだけを足す。
目的：初めて来た保護者・指導者が、数秒で自分の困りごとに合うアプリを見つけて開けること。

## 1. ファイル
- 直下に置く：`index.html`（CSSはファイル内）、`favicon.svg`・`apple-touch-icon.png`（シリーズ用＝全塁 on。§3）、`og.jpg`（1200×630）
- ライブラリ・ビルド・外部のフォント・アクセス解析を使わない。JSは `/shared/series.js` と、紹介ボタンの共有・コピー用の `/shared/share.v1.js`（DTShare。DUGOUTTOOLS.md §7）だけ
- sw.js を置かない（直下の sw は全アプリのページを支配してしまうため。禁止）
- アプリのフォルダの中は変えない

## 2. `<head>`（DUGOUTTOOLS.md §5 の形）
- title：`DugoutTools｜少年野球・中学野球の無料Webツール（スコア・球数・フォーム）`
- description / og:description：`少年野球・中学野球の現場で使える、無料・登録なしの道具をまとめています。試合のスコア、球数の記録、フォームの確認、練習メニュー作り、写真探しに。`
- og:title：`DugoutTools`、og:url：`https://yatti3g-byte.github.io/`、og:type：website

## 3. ページの構成（この順。各見出しは h2）
1. **先頭**：マーク（48px）＋ h1「DugoutTools」＋ 紹介文（§1 ja「少年野球・中学野球の現場で使える、無料・登録なしの道具」）＋ 小さなチップ2つ「ブラウザで使える」「記録は端末に保存」（紹介文の「無料」「登録なし」と重ねない）。画像・ボタンは置かない（すぐ下の一覧を1画面目に入れるため）
2. **困りごとから探す**（ページの中心）：見出しのすぐ下に1行「登録なしで、開いたらすぐ使えます。」（`--muted`）。困りごとのあるアプリのカード。並びは DUGOUTTOOLS.md §2 の順。カード全体が1つのリンク（同じタブで開く）。カードの中身：
   - 1行目：使う場面のラベル（下の表。DUGOUTTOOLS.md §2 のまとまりの名前：試合の記録・練習と指導・試合のあと。チップの見た目で1つ。`--accent2` の地に `--accent-text` の文字）
   - 困りごと（下の表。太字）
   - アプリ名（`--accent-text`・太字）、その下に §2 の一言説明（`--muted`）
   - 行と行の間をあけ、文字の塊に見えないようにする
   - カード一覧のすぐ下に1行：「英語版のあるアプリもあります：TapScore（English・Español）、PitchCount（English・Español）、CoachSync（English・Español）、BaseballDecode（English・Español）、FormNote（English・Español）」（TapScore の English・Español はそれぞれ /TapScore/en/・/TapScore/es/、PitchCount の English・Español はそれぞれ /PitchCount/en/・/PitchCount/es/、FormNote の English・Español はそれぞれ /form-note-en/・/form-note-es/、CoachSync の English・Español はそれぞれ /CoachSync/en/・/CoachSync/es/、BaseballDecode の English・Español はそれぞれ /BaseballDecode/en/・/BaseballDecode/es/ へのリンク。並びは §2 の台帳の順。カードの中に置かず、2列でもカードの間に隙間を作らない）
3. **データの扱い**：次の3つの小見出し（h3）に分けて書く＋末尾に小さく（13px・`--muted`）「{日付}に各アプリのコードで確認」。言い切りの安全表現（「完全に安全」など）を使わない。アプリの通信や外部の読み込みが変わったら、各アプリのコードで確かめて文と日付を直す
   - **端末の中で**：記録・写真・動画は、使っている端末のブラウザの中で処理・保存します。各アプリのコードに、それらをサーバーへ送る処理はありません。
   - **外に出るとき**：外に出るのは、共有ボタンで送ったとき、AIアプリやLINEに渡したとき、控えファイルを自分で送ったときだけです。
     - その下に小さく（13px・`--muted`）：※ShotFind は、ページを開くときに、顔を見分ける部品とモデルを外部の配信元（jsDelivr）から読み込みます（ダウンロードのみ）。ページは GitHub Pages で配信しています。GitHub は、セキュリティのために閲覧者のIPアドレスを記録します。
   - **使っていないもの**：アクセス解析・広告・Cookie は使っていません。
4. **DugoutToolsについて**：本文は2文以内（例：少年野球の現場の小さな不便を、ひとつずつ道具にしている個人開発のシリーズです。開発の話は note に書いています。）＋ その後に記事「野球の「ちょっと不便」を、自分で解決してみる。DugoutToolsを作っています。」（https://note.com/hearty_quokka171/n/n3125e677fe2a）へのリンク1行 ＋ リンク `DugoutToolsのページ`（§7 の専用ページ。同じタブ）・`note`（https://note.com/hearty_quokka171）・`GitHub`（https://github.com/yatti3g-byte）
5. **DugoutTools以外に作っているもの**：見出しのすぐ下に1行「DugoutToolsとは別のツールです。データの扱いは、各ツールのページで確かめてください。」（`--muted`）。その下に小見出し3つとカード（アプリ名・短いラベル・一言）。カード全体が1つのリンク（同じタブで開く）。
   - **英語学習 StudyDesk**
     - ThinkTrace（考え方）— 答えではなく考え方を選ぶ英検対策 — `/ThinkTrace/`
     - ThreeStep（長文）— 1回3文だけ読む長文トレーニング — `/ThinkTrace/reading/`
     - WordSphere（スペル）— A〜Zを1周する英単語クイズ — `/ThinkTrace/sphere/`
     - WordNexus（単語）— 9文字から英単語を作るパズル — `/ThinkTrace/nexus/`
     - GroupBundle（仲間分け）— 16語を4つのなかまに分ける — `/ThinkTrace/bundle/`
     - SquareKnot（しりとり）— 12文字をしりとりで使い切る英単語パズル — `/ThinkTrace/knot/`
     - ClueBridge（つながり）— 2つのヒントの両方とつながる英単語を選ぶパズル — `/ThinkTrace/bridge/`
     - LetterTrail（1文字ちがい）— 1文字ずつ変えて、英単語をつないでいくパズル — `/ThinkTrace/trail/`
     - GrammarScout（まちがい探し）— 英文の中のまちがいを1つ見つけて、正しく直すパズル — `/ThinkTrace/scout/`
   - **学習・記録**
     - GeoDrill（地理）— 地図で覚える中学の世界地理 — `/GeoDrill/`
     - LinkChain（社・理・国・英）— 中学の社会・理科・国語・英語をつながりで覚える一問一答 — `/LinkChain/`
     - TapRhythm（習慣）— 習慣の記録 — `/TapRhythm/`
   - **ちょっと遊べるもの**
     - そのお金、使い切れ（ゲーム）— 巨額のお金を使い切る買い物ゲーム — `/tsukaikire/`
     - パスワードを設定してください。（ゲーム）— 条件をクリアしていく言葉のゲーム — `/password-game/`
   - **載せ方の決まり**：DugoutTools のカード（2）より小さく、目立たない見た目（`.card-sm`）にする。画像・おすすめ文・宣伝の言葉を足さない。データの扱いの欄（3）より前に置かない。**これらのアプリは DugoutTools ではない。** 各アプリのページの題名・`og:title`・見出しに「DugoutTools」を付けない（シリーズの一つに見えてしまうため）。ポータルのカード文言にも DugoutTools を付けない。
   - **入れないもの**：これらのアプリを `shared/series.js`（DugoutToolsのアプリ一覧・フッター）、DUGOUTTOOLS.md §2 の台帳、各アプリのページ、sitemap.xml には入れない。各アプリは別リポジトリ（CLAUDE.md）で、ここはリンクだけ。アプリを足す・消すときは、この欄と PORTAL.md を同じPRで直す。
6. **フッター**：`<div id="dt-series" data-parts="foot"></div>` ＋ `/shared/series.js`（1行目は出さない（見出しに DugoutTools があるため）。紹介ボタン「📣 DugoutToolsを紹介する」（§1 の紹介文＋DugoutToolsの専用ページ（§7）のURLを送る。共有・コピーは `/shared/share.v1.js`（DTShare）を使い、読みこめないときは series.js の従来処理で動く。DUGOUTTOOLS.md §7）、応援のボタンと短い一文（DUGOUTTOOLS.md §1）だけを出す。アプリは2のカードで並べているので、series.js の一覧は出さない。応援リンクはこの1つだけ。ポータルで手書きしない）

| アプリ | 困りごと | 使う場面 |
|---|---|---|
| TapScore | 試合のスコアをスマホでつけたい | 試合の記録 |
| PitchCount | 投手の球数を、1球ずつ記録したい | 試合の記録 |
| TapScorebook | スコアブックの書き方が分からない | 試合の記録 |
| CoachSync | 練習を班に分けて、同時に回したい | 練習と指導 |
| BaseballDecode | コーチに言われた言葉の意味が分からない | 練習と指導 |
| PlayRead | 打球が来たとき、どこへ投げるか迷う | 練習と指導 |
| FormNote | 打ち方・投げ方を見比べたい | 練習と指導 |
| ShotFind | チームの写真から、わが子を探したい | 試合のあと |

## 4. 見た目
- DUGOUTTOOLS.md §4 のトークン・部品（`.card` など）と暗い画面に合わせる。色を新しく決めない
- 幅：1列（max 720px）。600px以上でカードを2列
- カードのタップ領域は全体。`:focus-visible` を付ける。動きは付けない

## 5. 載せないもの
- ニュース・更新情報の欄（更新を続けられないと古いまま残るため。開発の話は note へのリンクだけ）
- 問い合わせフォーム・登録・ポップアップ・広告
- アプリにない機能の説明、利用者数などの数字
- 野球以外のアプリの紹介・宣伝（§3-5 の欄だけは例外。決まりは §3-5）

## 6. 確認（DUGOUTTOOLS.md §9 に加えて）
- 375px 幅で、先頭と1枚目のカードが1画面に入る
- 全リンク（全アプリ＋TapScore en/es＋PitchCount en/es＋FormNote en/es＋CoachSync en/es＋BaseballDecode en/es＋note・GitHub・応援＋§3-5 の欄のリンク）が 200
- 各アプリのページが変わっていない

## 7. DugoutToolsの専用ページ（`DugoutTools/index.html`）
https://yatti3g-byte.github.io/DugoutTools/ 。段階3で直下のページを全アプリの一覧に変えたあとも、野球の保護者・指導者が「困りごとから探す」を使えるようにするページ。§1〜§6 に従い、次だけがちがう。
- 載せるのは §3 の 1〜4 と 6。**5「DugoutTools以外に作っているもの」は載せない**（野球のページとして目的をはっきりさせるため）
- 4 のリンクは、`DugoutToolsのページ` の代わりに `DugoutTools以外のアプリ`（直下のページの 5 の欄 `/#h-other`。同じタブ）を置く。段階3で直下のページを変えるときは、このリンク先も直す
- `favicon.svg`・`apple-touch-icon.png`・`og.jpg` は `DugoutTools/` に置く（直下の画像は、段階3で変わるため）
- title：`DugoutTools｜少年野球・中学野球で使える無料アプリ8本（スコア・球数・フォーム）`。本数はアプリを足したら直す（description も）
- description / og:description：`少年野球・中学野球の保護者と指導者のための、無料・登録なしのアプリ8本。試合のスコア、球数の記録、フォームの確認、写真探し、練習メニュー作り、スコアの書き方、野球用語を、困りごとから選べます。`
- canonical・og:url：このページのURL
- 段階3までは、カード・データの扱い・DugoutToolsについてを直すとき、**直下のページとこのページを同じPRで直す**
- sw.js と保存キーを持たない。sitemap は直下の `sitemap-portal.xml` に書く

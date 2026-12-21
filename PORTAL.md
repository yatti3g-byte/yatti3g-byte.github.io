# DugoutTools ポータル仕様 v13（2026-12-21）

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
2. **困りごとから探す**（ページの中心）：見出しのすぐ下に1行「登録なしで、開いたらすぐ使えます。」（`--muted`）。§2 の順にカード7枚。カード全体が1つのリンク（同じタブで開く）。カードの中身：
   - 1行目：使う場面のラベル（下の表。チップの見た目で1つ。`--accent2` の地に `--accent-text` の文字）
   - 困りごと（下の表。太字）
   - アプリ名（`--accent-text`・太字）、その下に §2 の一言説明（`--muted`）
   - 行と行の間をあけ、文字の塊に見えないようにする
   - カード一覧のすぐ下に1行：「英語版のあるアプリもあります：FormNote（English・Español）、BaseballDecode（English）」（FormNote の English・Español はそれぞれ /form-note-en/・/form-note-es/、BaseballDecode の English は /BaseballDecode/en/ へのリンク。カードの中に置かず、2列でもカードの間に隙間を作らない）
3. **データの扱い**：次の3つの小見出し（h3）に分けて書く＋末尾に小さく（13px・`--muted`）「{日付}に各アプリのコードで確認」。言い切りの安全表現（「完全に安全」など）を使わない。アプリの通信や外部の読み込みが変わったら、各アプリのコードで確かめて文と日付を直す
   - **端末の中で**：記録・写真・動画は、使っている端末のブラウザの中で処理・保存します。各アプリのコードに、それらをサーバーへ送る処理はありません。
   - **外に出るとき**：外に出るのは、共有ボタンで送ったとき、AIアプリやLINEに渡したとき、控えファイルを自分で送ったときだけです。
     - その下に小さく（13px・`--muted`）：※ShotFind は、ページを開くときに、顔を見分ける部品とモデルを外部の配信元（jsDelivr）から読み込みます（ダウンロードのみ）。ページは GitHub Pages で配信しています。GitHub は、セキュリティのために閲覧者のIPアドレスを記録します。
   - **使っていないもの**：アクセス解析・広告・Cookie は使っていません。
4. **DugoutToolsについて**：本文は2文以内（例：少年野球の現場の小さな不便を、ひとつずつ道具にしている個人開発のシリーズです。開発の話は note に書いています。）＋ その後に記事「野球の「ちょっと不便」を、自分で解決してみる。DugoutToolsを作っています。」（https://note.com/hearty_quokka171/n/n3125e677fe2a）へのリンク1行 ＋ 野球以外のアプリの1文（下）＋ リンク `note`（https://note.com/hearty_quokka171）・`GitHub`（https://github.com/yatti3g-byte）
   - **野球以外のアプリの1文**（記事のリンクの後、note・GitHub の前。`p.about-more`）：「野球のほかにも、英語学習のStudyDesk（ThinkTrace：考え方を選ぶ・ThreeStep：3文読解・WordSphere：スペル練習・WordNexus：単語づくり・GroupBundle：単語の仲間分け）、GeoDrill（地理学習）、TapRhythm（習慣の記録）、そのお金、使い切れ（買い物ゲーム）、パスワードを設定してください。（ことばのゲーム）も作っています。」
     - アプリ名だけがリンク（同じタブ）。URL：ThinkTrace＝/ThinkTrace/、ThreeStep＝/ThinkTrace/reading/、WordSphere＝/ThinkTrace/sphere/、WordNexus＝/ThinkTrace/nexus/、GroupBundle＝/ThinkTrace/bundle/、GeoDrill＝/GeoDrill/、TapRhythm＝/TapRhythm/、そのお金、使い切れ＝/tsukaikire/、パスワードを設定してください。＝/password-game/
     - リンクは文の中に置いたまま、押せる高さを 44px 相当にする（行の高さ 46px＋リンクの上下の余白 13px）。文字は本文と同じ大きさ、色はリンク色
     - 載せ方の決まり：欄・見出し・カード・アプリごとの説明文を作らない。DugoutTools のアプリの説明（2 のカード・3 のデータの扱い）と並べない
     - 入れないもの：これらのアプリを `shared/series.js`（DugoutToolsのアプリ一覧・フッター）、DUGOUTTOOLS.md §2 の台帳、各アプリのページ、sitemap.xml には入れない。各アプリは別リポジトリ（CLAUDE.md）で、ここはリンクだけ
     - アプリを足す・消すときは、この文とポータルを同じPRで直す
5. **フッター**：`<div id="dt-series" data-parts="foot"></div>` ＋ `/shared/series.js`（フッター1行目「DugoutTools」、紹介ボタン「📣 DugoutToolsを紹介する」（§1 の紹介文＋ポータルのURLを送る。共有・コピーは `/shared/share.v1.js`（DTShare）を使い、読みこめないときは series.js の従来処理で動く。DUGOUTTOOLS.md §7）、応援の行（説明の一文＋リンク。DUGOUTTOOLS.md §1）だけを出す。アプリは2のカードで並べているので、series.js の一覧は出さない。応援リンクはこの1つだけ。ポータルで手書きしない）

| アプリ | 困りごと | 使う場面 |
|---|---|---|
| TapScore | 試合のスコアをスマホでつけたい | 試合中 |
| PitchCount | 投手の球数を、1球ずつ記録したい | 試合中 |
| FormNote | 打ち方・投げ方を見比べたい | 練習後 |
| ShotFind | チームの写真から、わが子を探したい | 写真整理 |
| CoachSync | 練習を班に分けて、同時に回したい | 練習前日 |
| TapScorebook | スコアブックの書き方が分からない | 迷ったとき |
| BaseballDecode | コーチに言われた言葉の意味が分からない | 練習のあと |

## 4. 見た目
- DUGOUTTOOLS.md §4 のトークン・部品（`.card` など）と暗い画面に合わせる。色を新しく決めない
- 幅：1列（max 720px）。600px以上でカードを2列
- カードのタップ領域は全体。`:focus-visible` を付ける。動きは付けない

## 5. 載せないもの
- ニュース・更新情報の欄（更新を続けられないと古いまま残るため。開発の話は note へのリンクだけ）
- 問い合わせフォーム・登録・ポップアップ・広告
- アプリにない機能の説明、利用者数などの数字
- 野球以外のアプリの紹介・宣伝・欄（§3-4 の中の1文だけは例外。アプリ名のリンクと（ ）の短い言葉だけにし、画像・カード・おすすめ文を足さない）

## 6. 確認（DUGOUTTOOLS.md §9 に加えて）
- 375px 幅で、先頭と1枚目のカードが1画面に入る
- 全リンク（7アプリ＋FormNote en/es＋BaseballDecode en＋note・GitHub・応援＋§3-4 の1文のリンク）が 200
- 各アプリのページが変わっていない

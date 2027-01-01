# DugoutTools 共通仕様 v63（2027-01-01）

リポジトリ `yatti3g-byte.github.io` の直下に置く。各アプリは直下のフォルダ（フォルダ名＝URLのパス。変えない）。アプリ固有の仕様と矛盾したらアプリ固有を優先し、その差分を §10 に書き足す。
MUST＝必ず守る。SHOULD＝触った箇所で合わせる。既存の保存データ・ファイル形式は壊さない（変えるときは移行処理を付ける）。
§11「未決」は実装しない。

## 1. ブランド
- シリーズ名：`DugoutTools`（1語。読み「ダグアウトツールズ」は読みを示すときだけ）。NG：Dugout Tools / dugouttools / DUGOUTTOOLS
- 日本語の文中で前後にスペースを入れない：「DugoutToolsのアプリ」「DugoutToolsを紹介する」
- アプリ名：2語をつないだ英字（TapScore など）。カタカナにしない。後ろの日本語との間にスペースを入れない（「TapScoreで記録」）
- 紹介文：ja「少年野球・中学野球の現場で使える、無料・登録なしの道具」／en「Free baseball tools for the dugout. No sign-up.」／es「Herramientas de béisbol gratis, sin registro.」
- データの一言（紹介文に添える場合）：「記録や写真を、こちらのサーバーに送ることはありません。外に出るのは、自分で共有したり、AIアプリに渡したりしたときだけです。」
- バージョン表記：`<App> X.Y`（半角スペース）。試作は後ろに「（試作版）」/「(prototype)」/「(prototipo)」
- 応援：URL `https://buymeacoffee.com/formnote`。ボタン＋その下の短い一文の形で出す（フッターの見出し・1行目に DugoutTools があるので、ここでは名前をくり返さない）
  - ja ボタン「☕ 応援する」＋「無料・広告なし、個人で作っています。応援は任意です。」
  - en ボタン「☕ Support」＋「Free, ad-free, and made by one person. Support is optional.」
  - es ボタン「☕ Apoyar」＋「Gratis, sin anuncios y hecho por una sola persona. El apoyo es opcional.」
- ロゴ・ファビコンに⚾などの絵文字を使わない

## 2. アプリ台帳（一覧は常にこの順）
並びは3つのまとまり：試合の記録（TapScore・PitchCount・TapScorebook）→ 練習と指導（CoachSync・BaseballDecode・PlayRead・FormNote）→ 試合のあと（ShotFind）。アプリを足すときは、まとまりの中のどこに入るかを決めて、この表・`shared/series.js`・`apps.json`・ポータルのカードを同じ順にする（Issue #232）

| id | 名前 | 塁 | URL（https://yatti3g-byte.github.io/…） | 言語 | 保存キー接頭辞 | sw |
|---|---|---|---|---|---|---|
| tapscore | TapScore | 一塁 | /TapScore/ /TapScore/en/ /TapScore/es/ | ja en es | `tapscore-`（英語版は `tapscore-en-`、スペイン語版は `tapscore-es-`） | あり |
| pitchcount | PitchCount | 二塁 | /PitchCount/ /PitchCount/en/ /PitchCount/es/ | ja en es | `pitchcount-`（英語版は `pitchcount-en-`、スペイン語版は `pitchcount-es-`） | あり |
| tapscorebook | TapScorebook | 一・二塁 | /TapScorebook/ | ja | `tapscorebook_` | なし |
| coachsync | CoachSync | 三塁・本塁 | /CoachSync/ /CoachSync/en/ /CoachSync/es/ | ja en es | `coachsync_`（英語版は `coachsync_en_`、スペイン語版は `coachsync_es_`） | なし |
| baseballdecode | BaseballDecode | 二・三塁 | /BaseballDecode/ /BaseballDecode/en/ /BaseballDecode/es/ | ja en es | `baseballdecode-` | なし |
| playread | PlayRead | 一・三塁 | /PlayRead/ | ja | `playread-` | なし |
| formnote | FormNote | 三塁 | /form-note/ /form-note-en/ /form-note-es/ | ja en es | `formnote-<lang>-` | なし |
| shotfind | ShotFind | 本塁 | /ShotFind/ | ja | `shotfind-` | なし |

BaseballDecode の用語 id（bat-001 など）は公開したら変えない・消さない（ほかのアプリやURLから参照するため）。TapScorebook のプレーの id と、PlayRead の場面の id（def-001 など）・選択肢の id も同じ（公開したら変えない・消さない）

一言説明（全ページ同じ文。MUST）：
| 名前 | ja | 短い形（狭い場所とシリーズ一覧） | en | es | 短い形 en | 短い形 es |
|---|---|---|---|---|---|---|
| TapScore | 1球ずつタップして記録するスコアブック | スコアブック | A scorebook you keep one tap per pitch | Anotador de béisbol, un toque por lanzamiento | Scorebook | Anotador |
| PitchCount | 投げた球を1球ずつ記録し、制限まであと何球かを出す | 球数カウンター | Logs every pitch thrown and shows how many are left under your league's limit | Registra cada lanzamiento y muestra cuántos quedan según el límite de tu liga | Pitch counter | Contador de lanzamientos |
| TapScorebook | 迷ったプレーの記号と書き方を、場面から引けるガイド | スコアの書き方 | Look up how to mark tricky plays in a scorebook, by situation | Busca cómo anotar jugadas difíciles en el scorebook, por situación | How to score tricky plays | Cómo anotar jugadas difíciles |
| CoachSync | 同時に進める練習メニューを組み立てる | 練習メニュー作り | Plan practice drills that run at the same time | Organiza ejercicios de práctica que se hacen al mismo tiempo | Practice planner | Planificador de práctica |
| BaseballDecode | 指導の言葉を、体の動きと練習に訳す野球用語辞典 | 野球用語の翻訳 | Turns coaching phrases into body movements and drills | Traduce las frases de los entrenadores a movimientos y ejercicios | Coaching phrases decoded | Frases de entrenador explicadas |
| PlayRead | 野球の状況判断や戦術を、シミュレーションで体験するアプリ | 状況判断の練習 | Practice baseball decisions with simulated game situations | Practica decisiones de béisbol con situaciones de juego simuladas | Game-sense practice | Práctica de decisiones |
| FormNote | 打撃・投球のフォームを、2画面比較・コマ送り・角度測定で確認 | フォームの確認 | Check batting and pitching form with side-by-side video, frame-by-frame and angle tools | Revisa la técnica de bateo y pitcheo con dos videos lado a lado, cuadro a cuadro y medición de ángulos | Form check | Revisión de técnica |
| ShotFind | チームの試合写真から、わが子の写真を探す | わが子の写真探し | Find photos of your child in team game photos | Encuentra las fotos de tu hijo entre las fotos del equipo | Find your child's photos | Fotos de tu hijo |
- en/es のページで日本語だけのアプリには「(Japanese only)」「(solo en japonés)」を添える。en/es の文はネイティブ未確認
- 一覧では表示中のアプリ自身を太字・リンクなしにする
- 対象外：ScoreScan（claude.ai 内のみで動くため一覧に入れない）

note 記事（使い方ページ・ポータルからリンクする。別タブ・`rel="noopener"`）：
| アプリ | 題名 | URL |
|---|---|---|
| TapScore | 試合のスコアをチームの財産に。少年野球のデータを蓄積してAIで活用する | https://note.com/hearty_quokka171/n/n1fcd2c83f934 |
| TapScorebook | スコアブック、書けるようになったらいいな。少年野球の記録を少しずつ覚える方法 | https://note.com/hearty_quokka171/n/n455b749e24db |
| PitchCount | 【2026年版】学童野球・中学軟式の球数制限は？1日・1週間の投球数と管理方法 | https://note.com/hearty_quokka171/n/n00c4cf0015bf |
| FormNote | 撮っただけで終わらせない。野球のフォームを動画で比べて、AIに相談する方法 | https://note.com/hearty_quokka171/n/nc588bcf5b0b0 |
| CoachSync | 経験と勘に、AIという新しい視点を。少年野球の練習計画を進化させる | https://note.com/hearty_quokka171/n/n82e3402a6cb8 |
| ShotFind | 何百枚の試合写真から、自分の子どもを探す。AIで見つける少年野球の写真整理 | https://note.com/hearty_quokka171/n/n0710e1d2f323 |
| シリーズ（ポータル） | 野球の「ちょっと不便」を、自分で解決してみる。DugoutToolsを作っています。 | https://note.com/hearty_quokka171/n/n3125e677fe2a |
- 記事を足すときは、この表と、そのアプリの使い方ページ（ja）の「noteの記事」に足す（シリーズの記事はポータルとDugoutToolsの専用ページの「DugoutToolsについて」と PORTAL.md §3-4）

## 3. ロゴ
シンボル＝内野（三つの塁＋本塁）。viewBox 64×64。アプリの塁だけ `on`、他の塁は `off`、本塁は `plate`（本塁のアプリは本塁が `on`）。シリーズ用は全塁 `on`。
```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><style>.on{fill:#2f7d4f}.off{fill:#cfe3d6}.plate{fill:#1f2a22}@media (prefers-color-scheme:dark){.on{fill:#58b87e}.off{fill:#33423a}.plate{fill:#e8ede9}}</style>
<rect class="off" x="25" y="7" width="14" height="14" rx="3" transform="rotate(45 32 14)"/><!--二塁-->
<rect class="off" x="7" y="25" width="14" height="14" rx="3" transform="rotate(45 14 32)"/><!--三塁-->
<rect class="on" x="43" y="25" width="14" height="14" rx="3" transform="rotate(45 50 32)"/><!--一塁-->
<path class="plate" d="M24.5 44 H39.5 V51 L32 58 L24.5 51 Z"/><!--本塁-->
</svg>
```
- 5つ目以降のアプリ：走者の状況に見立てて、塁を2つ `on` にする（§2 の表の「塁」）。本塁を `on` にするときは本塁を `on` の色にする。全塁 `on`（満塁の形）はシリーズ専用で、アプリには使わない。同じ組み合わせを2つのアプリに使わない（Issue #232）
- ファイル（各アプリのフォルダ直下）：`favicon.svg`（上の形）、`apple-touch-icon.png`（180×180：地 #2f7d4f、on #fff、off #7fb592、plate #1f2a22、マークを 128px 相当で中央）
- 傾け・色替え・影・縁取りをしない
- 色の地（見出しの帯など）に置くときは、apple-touch-icon と同じ配色の角丸の四角で置く
- 見出し（SHOULD）：マーク 32〜40px＋アプリ名（太字）＋その下に小さく「DugoutTools」。英語・スペイン語版も同じ

## 4. デザイントークン（CSS変数名はこれに合わせる。既存の別名は触るときに置きかえる）
- 色の変数は `shared/tokens.v1.css` に置く。ページに同じ変数をコピーしない。アプリだけの変数はそのページに置く
```css
:root{--paper:#f6f5f0;--surface:#fff;--ink:#1f2a22;--muted:#5f6962;--line:#d9d8d0;
--accent:#2f7d4f;--accent-ink:#fff;--accent2:#e8f3ec;--accent-text:#256b42;--wn:#fff4d6;
--lamp-b:#2fa04e;--lamp-s:#e0b000;--lamp-o:#d8432e;--hit:#c2402d;--on-color:#fff;
--font:"Hiragino Sans","Noto Sans JP",system-ui,sans-serif;color-scheme:light}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--paper:#141a16;--surface:#1e2721;--ink:#e8ede9;--muted:#98a49b;--line:#33423a;
--accent:#58b87e;--accent-ink:#14201c;--accent2:#25382c;--accent-text:#58b87e;--wn:#3a3418;
--lamp-b:#3cc063;--lamp-s:#f0c21a;--lamp-o:#ef5a44;--hit:#ff7a66;--on-color:#14201c;color-scheme:dark}}
:root[data-theme="dark"]{/* 上の暗い画面と同じ値 */}
```
- `--muted` は #5f6962（旧 #6b756e は紙色の上で 4.4:1 のため変更）
- 文字と地のコントラスト 4.5:1 以上（24px以上の太字は 3:1）。組み合わせ：緑の地（`--accent`）→`--accent-ink`／赤の地→地は `--hit`、文字は `--on-color`（`--lamp-o` の地に小さな文字を置かない）／`--lamp-b`（ボールの緑）の地→#14201c／`--lamp-s`（黄）の地→#2a2104
- 薄緑（`--accent2`）の上の緑の文字＝`--accent-text`
- 例外：LINEの緑ボタン（#06c755 に白文字）、チュートリアルのカード（地 #2f7d4f 固定・文字 #fff）
- en/es の font：`system-ui,-apple-system,"Segoe UI",Roboto,"Hiragino Sans","Noto Sans JP",sans-serif`
- 文字：本文 15px/1.6、アプリ見出し h1 20px、h2 16px、補足 13px、入力欄 16px 以上（iOSの拡大を防ぐ）
- 角丸：カード 12px、ボタン 10px、チップ 99px。本体の幅 max 540px（動画アプリは画面いっぱい可）、使い方ページ 640〜720px
- PC でも本体の幅は上のまま。2列表示は、PC で使う理由があるアプリだけが決めて §10 に書く
- 部品（クラス名）：`.btn`（min-height 48px、最低 44px）、`.btn.primary`（緑の地。1画面に1つが基本）、`.btn.danger`（赤の文字と枠）、`.chip`／`.chip.on`（選択中＝`--accent2` の地・`--accent` の枠・`inset 0 0 0 1px`）、`.card`（`--surface`＋1px `--line`）、`.banner`（`--wn`）、`#toast`（画面上部中央）
- ポップアップ（MUST）：閉じ方を全アプリでそろえる。共通の部品は `shared/popup.v1.js`（`DTPopup.watch`）

  | 種類 | 例 | 閉じ方 |
  |---|---|---|
  | 見る・選ぶ | 使い方、カード、画像、一覧 | ✕（右上、44px以上、`aria-label="閉じる"`）・外側・戻る・Esc のどれでも |
  | 入力・確認 | 新しく作る、消す前の確認、入力欄のある画面 | 「やめる」（決めるボタンの横。決めるボタンと並ばない長い画面は右上の✕）・戻る・Esc。**外側では閉じない** |

  - 戻る（Android の戻るボタン・iPhone のスワイプ）は、いちばん上のポップアップだけを閉じる。前のページや画面には移らない
  - 閉じたら、開く前に押したボタンへフォーカスを戻す
  - 案内（チュートリアル）も「入力・確認」と同じ（「終了」・戻る・Esc。外側では閉じない）。画面いっぱいの写真のように外側がないものは、✕・戻る・Esc
  - 画面の移動を自分で履歴に入れるアプリは、移動の直前に `DTPopup.release()` を呼ぶ（TapScore）
  - 例外：BaseballDecode のカードの詳細は、カードごとのアドレスがあるので自前の履歴を使う。関連する語へ移ったあとの戻るは前のカード、ほかのアプリのリンクから直接開いたカードの戻るは来たページ
  - まだ入れていないアプリは §10 に書く
- フォーカス：`:focus-visible{outline:3px solid var(--accent);outline-offset:2px}`
- `prefers-reduced-motion` で動きを止める

## 5. ページの決まり
`<head>`（MUST。順番どおり）：
```html
<!DOCTYPE html><html lang="ja"><!-- en / es-419 -->
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{App}｜{検索されやすい言葉を入れた説明}</title><meta name="theme-color" content="#f6f5f0">
<meta name="description" content="{2文以内}">
<meta property="og:type" content="website"><meta property="og:title" content="{App}"><meta property="og:description" content="{…}">
<meta property="og:url" content="{公開URL}"><link rel="canonical" href="{公開URL}"><meta property="og:image" content="{公開URL}og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:locale" content="ja_JP"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="apple-touch-icon.png">
```
- 使い方ページ `help.html`：`og:type` は article、`og:url` と canonical は help.html
- 言語版のあるアプリ（FormNote など）は、canonical の後に `<link rel="alternate" hreflang="ja|en|es|x-default" href="…">` を入れる（各言語の同じページを指す。x-default は ja）。スペイン語は `es` と書く（`es-419` はGoogleが読めない。`<html lang>` は `es-419` のままでよい）。`tools/check` が、どの形の言語版も確かめる
- 本体の最後（設定画面やページ末尾）に、シリーズ一覧＋フッター（MUST）：
  - シリーズ一覧：見出し「DugoutToolsのアプリ」＋ §2 のまとまりごとの小見出し（試合の記録・練習と指導・試合のあと／en Game records・Practice & coaching・After the game／es Registro del partido・Práctica y entrenamiento・Después del partido）＋ 各アプリを1行ずつ（名前＋§2 の一言説明の「短い形」。枠で囲まず、行の間に線。600px以上で2列。自分は「このアプリ」の印・リンクなし）。紹介文（§1）はここに出さない（DugoutToolsのページにあるため）
  - フッターは左揃え。中揃え・1項目1行にしない
  1. `{App} X.Y · 更新日 YYYY-MM-DD · DugoutTools` を1行で。「DugoutTools」は専用ページ `/DugoutTools/` へのリンク（記録中の画面を残すため、一覧と同じく新しいタブ。en/es では「(Japanese only)」「(solo en japonés)」を添える）
  2. 紹介ボタン「📣 このアプリを紹介する」（en「📣 Share this app」／es「📣 Compartir esta app」。中身は §7）と応援ボタン（§1）を横に並べる
  3. 応援の短い一文（§1）
- 応援リンクは1ページに1つ（series.js が出す）。ページに独自の応援欄を作らない
- 一覧とフッターは /shared/series.js が描く。各ページには `<div id="dt-series" data-version="X.Y"></div>` と `<script src="/shared/series.js" defer></script>` だけを置き、手書きしない
- **更新日（MUST）**：アプリの本体のページ（言語版も）の `#dt-series` に `data-updated="YYYY-MM-DD"` を付ける。フッターの1行目に「更新日」と出る。そのアプリのフォルダの中を変えたら、どの言語版も作業した日（日本時間）に直す（直し忘れは `tools/check/check-updated.mjs` がPRで止める）。版の番号とは別
- `data-parts="foot"` を付けると、一覧の欄を出さず、フッター（紹介ボタン・応援）だけを出す（ポータルのように、ページ自身がアプリを並べるとき）。アプリの外のページでは、見出しに DugoutTools があるので1行目を出さない（`data-updated` があるときは更新日だけ出す）。アプリのフォルダの外のページ（ポータルとDugoutToolsの専用ページ）では、紹介ボタンは「📣 DugoutToolsを紹介する」になる
- 使い方ページから本体へ戻るリンクは `./`（`index.html` と書かない。同じページのアドレスを1つにするため）
- 使い方ページ（MUST）：はじめる手順 → 主な機能 → データの扱い（§6 の3つの見出し） → よくある質問 → noteの記事（そのアプリの記事があるときだけ。ja のページだけ。§2 の「note 記事」の表から） → シリーズ一覧（短い形つき） → フッター
- 外部リンクは `target="_blank" rel="noopener"`

## 6. データとプライバシー
- 記録・写真・動画をサーバーへ送らない。AIのAPIをアプリから呼ばない
- 使い方ページの「データの扱い」の見出し（文言固定）：
  - ja：「どこで処理するか」「この端末に保存するもの」「外と通信するとき」
  - en：「Where it runs」「What is saved on this device」「When it connects to the internet」
  - es：「Dónde se procesa」「Qué se guarda en este dispositivo」「Cuándo se conecta a internet」
- 保存（MUST）：全アプリが同じドメイン（yatti3g-byte.github.io）なので、localStorage・Cache Storage・IndexedDB は全アプリで共有される
  - キーは必ず §2 の接頭辞で始める。言語版があるアプリは言語も入れる（`formnote-es-aikind`）
  - CoachSync・TapScorebook は既存の保存データを壊さないため、接頭辞の区切りが `_`（`coachsync_saved_plans_v1`）。新しいキーも同じ区切りにする
  - 汎用の名前（`settings`、`data` など）は禁止
  - 選択肢を保存するときは、表示文ではなく固定の値（`value="bat"`）を保存する。読めない値なら既定値に戻す
  - 保存は try/catch。失敗したら画面で知らせる（黙って消さない）
  - 保存の読み書きは `shared/storage.v1.js` を使う（アプリを触るときに置きかえる）
  - `shared/` の部品は、使う前にあるかを確かめ、ないときも本体が動くようにする
  - 日付と時刻は `shared/datetime.v1.js` を使う。`toISOString` や `new Date("YYYY-MM-DD")` で日付を作らない
  - 既存キーの名前を変えるときは、旧キーを読んで新キーに書き、旧キーを消す
- 控えファイル（JSON）：`{"app":"{App}","kind":"backup","v":N,"at":<epoch ms>,…}`。読み込みは中身を検証し、置きかえか合わせるかをボタン名で明示する。置きかえる前の状態を1つ残す
- 外部から読み込むスクリプト：版を固定し `integrity`（SRI）と `crossorigin="anonymous"` を付ける。できればリポジトリに置いて自ドメインから読む（複数アプリで使うものは `shared/`）
- アクセス解析・Cookie：入れない（§11）
- 見本データ：`sample:true` の印を付け、まとめて消せるようにする

## 7. AI相談・共有
- AI相談：アプリは質問文（と画像）を作るだけ。流れ＝文を表示（編集可）→ ボタン「質問文をコピーして、AIアプリに送る」→ クリップボードにコピー＋`navigator.share`（画像があれば files 付き）。共有できない端末はコピーと案内だけ。共有・コピーは shared/share.v1.js（DTShare）を使う
  - 選手の名前を伏せる選択肢を付ける（初期値オン）
  - 体に関わる相談には必ず添える：「肩やひじに痛み・違和感がある選手は、AIに相談せず、投げさせないでください。」（アプリに合わせて言い換え可）
    - 英語版：「Players with shoulder or elbow pain or discomfort should not consult AI or throw.」　スペイン語版：「Los jugadores con dolor o molestias en el hombro o el codo no deben consultar a la IA ni lanzar.」（FormNote の英語版・スペイン語版と同じ形。アプリに合わせて言い換え可）
  - 計算できる数字（上限・残り球数など）はアプリが計算して渡し、AIに計算させない
- 共有する画像：下に帯（地 #14201c、マーク、`{App}で記録 · DugoutTools`、URL、QRコード）。参考実装：FormNote の `withCredit()` と `qrMatrix()`
- 記録の共有文（LINEなど）の最後の行：`（{App}で記録 · DugoutTools）`。URLは入れない。どのルール・形式で記録したかを添えるときは、前に ` · ` でつないでよい（PitchCount：`（学童のルール · PitchCountで記録 · DugoutTools）`、自分で決めた上限は `（自分で決めた上限 · PitchCountで記録 · DugoutTools）`）
- 紹介の文（フッターの紹介ボタン。series.js が出す）：「{App}：{§2 の一言説明}。無料・登録なしで、ブラウザで使えます。」＋改行＋そのアプリの公開URL（言語版は自分の言語のURL）。ポータルとDugoutToolsの専用ページは §1 の紹介文＋専用ページのURL（`/DugoutTools/`）。共有・コピーは shared/share.v1.js（DTShare）を使う
  - 紹介の文にはURLを入れる。記録の共有文には入れない
  - 記録・写真・名前など、利用者のデータは一切入れない
  - `navigator.share({title,text,url})`。使えない端末はクリップボードにコピーして「コピーしました」を出す
- 子どもの写真そのもの（ShotFind の送信）には帯や文字を入れない

## 8. オフライン（sw.js を置くアプリ）
```js
const PREFIX='{id}-',CACHE=PREFIX+'v1';            // 中身を変えたら v を上げる
const FILES=['./','./index.html','./help.html','./favicon.svg','./apple-touch-icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
// fetch：ページは通信を先に、だめなら保存した版（常に最新を出す）
```
- 自分の接頭辞以外のキャッシュを絶対に消さない（他アプリのオフラインが壊れる）
- 登録は `location.protocol==='https:'` かつ `window.self===window.top` のときだけ

## 9. 文章・操作
- です・ます。短く。専門用語には説明を添える。数字は半角
- ボタンは「何が起きるか」の動詞（「控えファイルを作る」）。危ない操作は赤のボタン＋確認の画面（何が消えるか・元に戻せるかを書く）
- エラー表示：何が起きたか＋次にすること（「ファイルを読めませんでした。TapScoreの控えファイルを選んでください」）
- 野球用語は少年野球の現場の言い方（打席・投球数・登板・休養日）。規則に関わる判定には出典と確認日を画面に出す
- タップ領域 44px 以上。アイコンだけのボタンに `aria-label`。色だけで区別しない
- 試合中に片手で使う画面（TapScore の記録、PitchCount の数える）は、主要な操作を画面の下半分に置き、隣り合うボタンの間を8px以上あける
- ページ全体は横にはみ出さない。スコア表など広い表だけは、表の中で横スクロールしてよい
- リリース前（MUST）：読み込み時にコンソールのエラーなし／暗い画面で全画面を目視／375px幅で横スクロールなし／§2 の一覧・§5 のフッターが最新
- PR では自動の確認（check。`tools/check`、GitHub Actions の `.github/workflows/check.yml`）が通ること。失敗があるときはマージしない。例外は `tools/check/allow.json` に理由つきで書く。暗い画面での目視など、自動で見られないものは今までどおり人が確かめる

## 10. 現状の差分（触るときに直す。直したら行を消す）
- CoachSync 以外の日付・時刻の置きかえ（候補：ほかのアプリの現地日付計算）
- BaseballDecode のカード本文は辞典としての文体（常体・長文）で、§9の「です・ます。短く」と差がある（触るときに少しずつ合わせる）

## 11. 未決（実装しない）
- 画像のない共有用ページを作るか
- アクセス解析

## 12. 新しいアプリを追加するとき
0. アプリを直下のフォルダとして作る（フォルダ名＝URL）
1. どのまとまり（試合の記録・練習と指導・試合のあと）のどこに入るかを決め、§2 のその位置に行を足す（id、名前、塁＝まだ使っていない2つの組み合わせ（§3）、URL、言語、接頭辞、sw）と一言説明（ja／短い形／en／es／短い形 en／短い形 es）
2. §3 のロゴで、1で決めた2つの塁を `on` にした形の `favicon.svg`・`apple-touch-icon.png` を作る（全塁 `on` はシリーズ専用なので使わない）
3. §4 のトークン、§5 の `<head>`・フッター・使い方ページ、§6 の保存の決まり、§9 のリリース前の確認を満たす
4. shared/series.js の APPS と `apps.json` に、§2 と同じ位置で1行足す（全アプリの一覧とフッターに出る）
5. ポータルとDugoutToolsの専用ページのカード（PORTAL.md §3 の表）にも、同じ位置に、まとまりの名前の札で足す
6. アプリのフォルダに sitemap.xml を作り（各URLに lastmod）、直下の sitemap.xml に1行足す
7. この文書の版と日付を上げる

## 13. 多言語化の方式
- 順番は、土台の整理（見た目を変えない）→ 英語を薄く公開 → スペイン語。全アプリ・全内容がそろうまで待たない
- 新しい言語版は、原則として言語ごとのフォルダ複製にしない。1つのコードに言語別のデータを持ち、入口ページだけ言語別に分けて、URL・hreflang（§5）・og は言語ごとに持つ。FormNote の既存の言語別フォルダ（/form-note/ /form-note-en/ /form-note-es/）は今のままにし、無理に寄せない
- 言語の切りかえを、アプリの画面（ヘッダー・設定・一番下のどれか）と使い方ページの両方に置く。今の言語のほかの全部の言語へ、同じページどうしでつなぐ（使い方ページで、本体と同じ記録の説明の中に置くときは、相手の本体へのリンクでよい）。リンクの文字はその言語の名前（日本語・English・Español）
- 言語版のあるほかのアプリへは、同じ言語の版につなぐ。言語版が増えたら、つないでいる側の「(Japanese only)」とリンク先も直す
- まだ訳していない内容は、その言語の一覧に出さない（日本語を混ぜて出さない）。日本語版への追加は、翻訳を待たずに進めてよい
- 保存キーは言語別にする（§6）。絞り込みなどの選択肢は表示文ではなくコードで保存し、コード化の前の保存値は読みかえる。BaseballDecode の日本語版の保存キーは今のまま（`baseballdecode-pinned` など）とし、新しい言語は `baseballdecode-en-`・`baseballdecode-es-` のように言語を入れる。見返すカードなどは言語ごとに別に持つ
- 画面の文言と図の中の文字は、対応表から取る形に寄せる（BaseballDecode の図は `DIAGRAM_LABELS`。README 参照）
- 事実の誤りは、見つけたらすぐ直す。訳したあとの言語がある場合は、同じPRでその言語も直す

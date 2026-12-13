# shared/knowledge

DugoutTools の共通ナレッジ（用語・ドリル）を置く場所です。
用語の説明・ドリル手順の正文はこのデータのみに置き、各アプリは `id` で参照します（コピーしません）。
決まりの本体は DUGOUTTOOLS.md §6 です。

## ファイル

- `terms-*.v1.js` … BaseballDecode の用語カード（カテゴリ別）。`window.DTKnowledgeTerms` に追記します。
  カテゴリとファイル名・id の接頭辞はそろえます：打者 `terms-bat.v1.js`（`bat-`）、投手 `terms-pit.v1.js`（`pit-`）、
  守備 `terms-fld.v1.js`（`fld-`）、走塁 `terms-run.v1.js`（`run-`）、守備位置 `terms-pos.v1.js`（`pos-`）、
  実戦戦術 `terms-tac.v1.js`（`tac-`）。
- `drills.v1.js` … ドリル名と回数だけの軽い一覧（CoachSync 用。後述）。
- `/shared/knowledge.v1.js` … 読み取り API（`window.DTKnowledge`）と CoachSync へのブリッジ。
  どの関数も例外を投げません。外へ何も送りません。

## 用語データの形

1語は次の項目を持ちます（BaseballDecode のカードと同じ形）。

| 項目 | 中身 |
|---|---|
| `id` | 公開した id（例 `bat-001`）。消さない・変えない |
| `layer` | 層（`L1`・`L2`・`L3`） |
| `category` | 部門（打者・投手・守備・走塁・守備位置・実戦戦術） |
| `roles` | 関係する役割の配列 |
| `title` | 見出し（指導の言葉） |
| `symptoms` | 症状・気になる様子の配列 |
| `translation` | 体の動きへの翻訳 |
| `why` | 理由 |
| `theoryCompare` | 昔の指導と現代の理論の比べ（ない語は空でよい） |
| `misconception` | よくある勘違い |
| `drill` | `{ name, steps, reps, goal }`（ドリル名・手順の配列・回数・ねらい） |
| `relatedIds` | 関連する語の id の配列 |
| `diagramType` / `diagramCaption` | 図解の種類と説明。図解の描画は BaseballDecode 側に残し、データには種類と説明だけを持ちます |

`terms-*.v1.js` は、代入ではなく追記の定型で書きます（代入で書くファイルが混ざると、先に読んだ分が消えます）。

```js
window.DTKnowledgeTerms = window.DTKnowledgeTerms || [];
window.DTKnowledgeTerms.push(
  { id: "bat-001", /* … */ },
  { id: "bat-002", /* … */ }
);
```

## CoachSync には軽い一覧を読む

CoachSync が必要とするのはドリル名と回数（`reps`）だけです。
全文（BaseballDecode 本体は約310KBで、その大半が用語データ）を CoachSync に読ませず、
`drills.v1.js` に `id` と `drill: { name, reps }` だけの項目を同じ追記の定型で置き、CoachSync はそちらを読みます。

- 全文の `terms-*.v1.js` と軽い `drills.v1.js` を同じページで両方読まないでください（同じ id が二重になります）。
- 軽い一覧の項目は、全文の項目から作ります。正文は全文側だけに置き、軽い一覧には説明文を持ちません。

## 読み込み方

データと API の読み込み順は自由です（API は呼ぶときに `window.DTKnowledgeTerms` を見ます）。
ブリッジの保存は `shared/storage.v1.js`（DTStorage）経由で、部品がないときは localStorage 直接の予備で動きます。
DTStorage の有無も呼ぶたびに確かめるので、`storage.v1.js` との順序も自由です。
推奨は storage → データ → knowledge の順です。

```html
<script src="/shared/storage.v1.js"></script>
<script src="/shared/knowledge/terms-bat.v1.js"></script>
<script src="/shared/knowledge/terms-pit.v1.js"></script>
<script src="/shared/knowledge/terms-fld.v1.js"></script>
<script src="/shared/knowledge/terms-run.v1.js"></script>
<script src="/shared/knowledge/terms-pos.v1.js"></script>
<script src="/shared/knowledge/terms-tac.v1.js"></script>
<script src="/shared/knowledge.v1.js"></script>
```

将来 sw.js のあるアプリ（TapScore・PitchCount）で使うときは、読むファイルを sw.js の FILES にも足し、CACHE の版を上げてください（§8）。

## 部品・データが読み込めないとき

§6「ないときも本体が動く」に従います。

- `knowledge.v1.js` が読めないとき：各アプリは `window.DTKnowledge` の有無を確かめ、なければ連携のボタン・受け取りを出さず、本体の機能はそのまま使えるようにします。
- データ（`terms-*.v1.js`）が読めないとき：API は空の配列・`null` を返します。BaseballDecode はデータが読めないと辞典そのものが空になるため、
  移行の際は「読めなかったら再読み込みを案内する」表示を用意し、空の辞典をそのまま出さないでください。
- `storage.v1.js` が読めないとき：ブリッジは localStorage 直接の予備で動きます。

## API

```js
DTKnowledge.terms();        // 全語の複製（書き換えても共通データは変わらない）
DTKnowledge.get("bat-001"); // 1語の複製。なければ null
DTKnowledge.withDrill();    // id とドリル名のある語だけ
DTKnowledge.drillAsMenuItem(term); // { name, minutes, source, termId }。ドリル名が空なら null
```

- `minutes` は `drill.reps`（例「10回 × 2セット」）の回・球・本の数とセット数から推定します
  （量で5・8・10・15・20分。数が読めないものは10分）。第2引数で分数を渡すと、整数化して0〜120に丸めます。
- `source` と `termId` は、将来「どの用語から来たか」を CoachSync の画面に出すための控えです。
  今の CoachSync は保存のときに `name` と `minutes` だけに削ります。画面に出すときは CoachSync 側の保存の形を変える話になります。

## ブリッジ（BaseballDecode → CoachSync）

送り手（BaseballDecode の「練習メニューへ」ボタンなど）：

```js
const result = DTKnowledge.queueAddDrillsToCoachSync(["bat-001", "pit-003"]);
// result = { ok: true, count: 2, dropped: 0 }
```

- 重複した id は除き、CoachSync の `preDrills` の上限に合わせて先頭4件だけを送ります。
  上限で送らなかった件数は `dropped` に入るので、呼び出し側で「4件まで送りました」などと知らせてください。
- 配列でない値・知らない id だけのときは `{ ok: false, count: 0, dropped: 0 }` を返します（例外は投げません）。
- ブリッジキーは `dugout-bridge-v1`（アプリ間ブリッジ用の共通接頭辞 `dugout-`、DUGOUTTOOLS.md §6）。
  30分で期限切れです。未来の時刻・未知の版・壊れた形は、読んだときに消して受け取りません。

受け手（CoachSync 起動時）：

```js
const items = DTKnowledge.peekPreDrillsBridge(); // 読むだけ。消さない
// preDrills に足せたら消す。足せなかったら消さずに残す（30分で期限切れ）
if (added) DTKnowledge.clearBridge();
```

- 足す余地があると分かっているときだけ `consumePreDrillsBridge()`（読んで消す）を使ってください。
  `preDrills` がすでに4件あるときに消すと、受け取った分が黙って消えます。
- 二重受け取りは起きません（消したあとは空が返ります）。

## ルール

- 用語の説明・ドリル手順の正文はこのデータのみ。各アプリにコピーしない。
- 公開した `id` は消さない・変えない。
- ブリッジキーは `dugout-bridge-v1`（30分で期限切れ）。

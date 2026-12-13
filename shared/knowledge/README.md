# shared/knowledge

DugoutTools の共通ナレッジ（用語・ドリル）を置く場所です。

## ファイル

- `terms-*.v1.js` … BaseballDecode の用語カード（カテゴリ別）。`window.DTKnowledgeTerms` に追記します。
- `/shared/knowledge.v1.js` … 読み取り API と CoachSync へのブリッジ。

## 使い方

```html
<script src="/shared/knowledge/terms-bat.v1.js"></script>
<script src="/shared/knowledge/terms-pit.v1.js"></script>
<script src="/shared/knowledge/terms-def.v1.js"></script>
<script src="/shared/knowledge/terms-run.v1.js"></script>
<script src="/shared/knowledge/terms-pos.v1.js"></script>
<script src="/shared/knowledge/terms-tac.v1.js"></script>
<script src="/shared/knowledge.v1.js"></script>
```

```js
DTKnowledge.get("bat-001");
DTKnowledge.queueAddDrillsToCoachSync(["bat-001"]);
// CoachSync 起動時
const items = DTKnowledge.consumePreDrillsBridge();
```

## ルール

- 用語の説明・ドリル手順の正文はこのデータのみ。各アプリにコピーしない。
- 公開した `id` は消さない・変えない。
- ブリッジキーは `dugout-bridge-v1`（30分で期限切れ）。

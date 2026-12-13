# shared/knowledge

DugoutTools の**用語・ドリルの正本**を置く場所です。

## このディレクトリの役割

- 説明文・ドリル手順の正文はここにだけ置く
- 各アプリ（BaseballDecode / CoachSync / TapScore など）は **id で参照**し、文章をコピーしない
- 公開した `id` は消さない・変えない

詳細なフィールド定義は [SCHEMA.md](./SCHEMA.md) を参照。

## ファイル

| ファイル | 内容 |
|---|---|
| `SCHEMA.md` | スキーマ v1 |
| `terms-*.v1.js` | カテゴリ別の用語データ（`window.DTKnowledgeTerms` に追記） |
| `/shared/knowledge.v1.js` | 読み取り API（`DTKnowledge`） |

## 読み込み順（例）

```html
<script src="/shared/knowledge/terms-bat.v1.js"></script>
<script src="/shared/knowledge/terms-pit.v1.js"></script>
<!-- 他カテゴリ -->
<script src="/shared/knowledge.v1.js"></script>
```

```js
DTKnowledge.get("bat-001");
DTKnowledge.withDrill();
DTKnowledge.asMenuItem(DTKnowledge.get("bat-001")); // CoachSync 用 {name, minutes, termId}
```

## 移行の進め方

1. **今（このPR）** … スキーマ + API + サンプル1件
2. **次** … BaseballDecode の `WORDS_DATA` 54語を `terms-*.v1.js` に移し、BD は正本を読む
3. **その次** … CoachSync が `drill` をメニューに足す

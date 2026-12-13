# 共通ナレッジ（terms）スキーマ v1

正本は `shared/knowledge/terms-*.v1.js`。各アプリに説明文をコピーしない。公開した `id` は消さない・変えない。

## 必須

| フィールド | 型 | 説明 |
|---|---|---|
| id | string | 安定ID（例 `bat-001`） |
| layer | `"L1"` \| `"L2"` \| `"L3"` | 粒度 |
| category | string | 打者 / 投手 / 守備 / 走塁 / 守備位置 / 実戦戦術 |
| roles | string[] | 主な対象（表示用） |
| title | string | 指導でよく聞く言葉 |
| symptoms | string[] | 現場の見え方・悩み |
| translation | string | 体の動きとしての訳（一文〜） |
| drill | object | 今日やる練習 |
| drill.name | string | 練習名 |
| drill.steps | string[] | 手順 |
| drill.reps | string | 回数・セット |
| drill.goal | string | できている目安 |

## 任意（あってもよい）

| フィールド | 型 | 説明 |
|---|---|---|
| why | string[] | なぜそうなるか |
| misconception | string | よくある誤解 |
| theoryCompare | object | 従来 / 現代 / 結論（BaseballDecode向け） |
| relatedIds | string[] | 関連用語の id |
| diagramType | string | 図解の種類キー |
| diagramCaption | string | 図解の説明 |
| source | string | 出典メモ（稀） |
| safety | string | 安全上の注意（今後用） |

## 他アプリが使う核

CoachSync・TapScore などが参照してよい最小セット：

`id`, `layer`, `category`, `roles`, `title`, `symptoms`, `translation`, `drill`, `safety`

## 読み方

```html
<script src="/shared/knowledge/terms-bat.v1.js"></script>
<!-- 他カテゴリも同様 -->
<script src="/shared/knowledge.v1.js"></script>
```

```js
DTKnowledge.terms();           // 全件
DTKnowledge.get("bat-001");  // 1件
DTKnowledge.withDrill();       // drill があるもの
DTKnowledge.byCategory("投手");
```

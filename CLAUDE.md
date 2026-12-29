# yatti3g-byte.github.io（ymonota-labのトップページと、DugoutTools）

## 先に読むもの
触る場所に合わせて、作業の前に全文を読む。当てはまる行が複数あれば、どれも読む。

| 触る場所 | 読む文書 |
|---|---|
| どこでも | `BRAND.md`（全アプリ共通の決まり） |
| 野球アプリのフォルダ（`TapScore/`・`PitchCount/`・`form-note/`・`form-note-en/`・`form-note-es/`・`ShotFind/`・`CoachSync/`・`TapScorebook/`・`BaseballDecode/`・`PlayRead/`）、`shared/`、`tools/check/` | `DUGOUTTOOLS.md`（DugoutToolsだけの決まり） |
| `DugoutTools/`（シリーズの専用ページ） | `PORTAL.md` §7 と `DUGOUTTOOLS.md` |
| 直下の `index.html`・`og.jpg`・`favicon.svg`・`apple-touch-icon.png`・sitemap | `PORTAL.md` と `DUGOUTTOOLS.md`（今のトップページはDugoutToolsのページでもあるため） |
| `apps.json` | `BRAND.md` §6 |

- `DUGOUTTOOLS.md` は野球アプリのための決まり。StudyDeskなど、ほかのアプリに当てはめない
- 下に出てくる §8・§9・§10 は、`DUGOUTTOOLS.md` の番号

## 構成
- 直下のフォルダ＝アプリ（`DugoutTools/` だけは、シリーズの専用ページ）。公開URL＝https://yatti3g-byte.github.io/{フォルダ}/。フォルダ名を変えない
- `.nojekyll` を消さない。main にマージすると数分で公開される
- 野球以外のアプリ（ThinkTrace など）は別リポジトリ。ここに入れない

## 作業の決まり
- 変更はブランチを切ってPRで出す。main に直接 push しない
- 頼まれたアプリのフォルダだけを変える。`BRAND.md`・`DUGOUTTOOLS.md`・`CLAUDE.md`・`shared/` は頼まれたときだけ変える
- sw.js のあるアプリは、中身を変えたら `CACHE` の版を上げる（§8）
- §10 の項目を直したら、その行を消す（同じPRで）
- PR を出す前に `tools/check` で `npm run check` を通す（GitHub Actions の check も同じ確認。失敗があるときはマージしない）
- PRの説明に、変えたこと・§9 リリース前の確認の結果を書く
- アプリの名前・一言説明・URL・言語を変えたら、`apps.json` も同じPRで直す（`tools/check` が、ずれを失敗にする）

## AI どうしの分担

- **原本は GitHub に置く。** 大きめの作業は Brief の Issue（`.github/ISSUE_TEMPLATE/brief.yml`）を先に作り、PR の説明に `Closes #番号` と書く。どの AI も、要約ではなく Brief・`CLAUDE.md`・差分をじかに読む。小さな直しは、PR の説明の「目的」を原本とする。
- **PR はまず下書き（Draft）で出す。** GitHub Actions の検査がすべて成功してから「Ready for review」にする（検査に落ちて直すたびに、レビューの回数を使わないため）。検査に落ちたら、下書きのまま直す。自分で切りかえられない AI は、検査が成功したことを持ち主に伝えて、切りかえてもらう。
- **レビューは自動で最大2回**（`.github/workflows/ai-review.yml`）。直すのは、持ち主が PR に `@claude 直して` と書いたときだけ（`.github/workflows/ai-fix.yml`）。AI どうしで自動の往復をさせない。下書きの PR は数えない。上限のあとにもう一度見せるときは `@claude レビューして` と書く。
- **1つのアプリで同時に作る AI は1つ。** muse・Grok などの指摘は参考で、直すかどうかは持ち主が決める。Claude・ChatGPT・muse・Grok はマージしない。
- **秘密のことは Issue・PR に書かない。** このリポジトリは公開されている。

## アプリ固有の決まり（共通仕様より優先。ただし `BRAND.md` §1 は上書きできない。必要になったら書き足す）

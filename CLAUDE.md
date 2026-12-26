# DugoutTools（yatti3g-byte.github.io）
@DUGOUTTOOLS.md

## 構成
- 直下のフォルダ＝アプリ。公開URL＝https://yatti3g-byte.github.io/{フォルダ}/。フォルダ名を変えない
- `.nojekyll` を消さない。main にマージすると数分で公開される
- 野球以外のアプリ（ThinkTrace など）は別リポジトリ。ここに入れない

## 作業の決まり
- 変更はブランチを切ってPRで出す。main に直接 push しない
- 頼まれたアプリのフォルダだけを変える。`DUGOUTTOOLS.md`・`CLAUDE.md`・`shared/` は頼まれたときだけ変える
- sw.js のあるアプリは、中身を変えたら `CACHE` の版を上げる（§8）
- §10 の項目を直したら、その行を消す（同じPRで）
- PR を出す前に `tools/check` で `npm run check` を通す（GitHub Actions の check も同じ確認。失敗があるときはマージしない）
- PRの説明に、変えたこと・§9 リリース前の確認の結果を書く
- 直下の index.html（ポータル）を触るときは PORTAL.md も読む

## AI どうしの分担

- **原本は GitHub に置く。** 大きめの作業は Brief の Issue（`.github/ISSUE_TEMPLATE/brief.yml`）を先に作り、PR の説明に `Closes #番号` と書く。どの AI も、要約ではなく Brief・`CLAUDE.md`・差分をじかに読む。小さな直しは、PR の説明の「目的」を原本とする。
- **PR はまず下書き（Draft）で出す。** GitHub Actions の検査がすべて成功してから「Ready for review」にする（検査に落ちて直すたびに、レビューの回数を使わないため）。検査に落ちたら、下書きのまま直す。自分で切りかえられない AI は、検査が成功したことを持ち主に伝えて、切りかえてもらう。
- **レビューは自動で最大2回**（`.github/workflows/ai-review.yml`）。直すのは、持ち主が PR に `@claude 直して` と書いたときだけ（`.github/workflows/ai-fix.yml`）。AI どうしで自動の往復をさせない。下書きの PR は数えない。上限のあとにもう一度見せるときは `@claude レビューして` と書く。
- **1つのアプリで同時に作る AI は1つ。** muse・Grok などの指摘は参考で、直すかどうかは持ち主が決める。Claude・ChatGPT・muse・Grok はマージしない。
- **秘密のことは Issue・PR に書かない。** このリポジトリは公開されている。

## アプリ固有の決まり（共通仕様より優先。必要になったら書き足す）

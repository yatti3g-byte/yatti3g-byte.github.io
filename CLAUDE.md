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

## アプリ固有の決まり（共通仕様より優先。必要になったら書き足す）

// PitchCount の使える言語の一覧（1か所にまとめる）。
// 今は日本語だけ。英語・スペイン語を足すときは、この一覧に1行足し、
// data/<言語>/ui.js（画面の文言）と <言語>/ に入口ページを置きます（I18N.md の段階4・5）。
// 日本語は元の言語のため、画面の文言は app.js の UI_STRINGS.ja にあります。
// storageKey は今は書いてあるだけで、app.js の KEY は直書きです。保存キーをここから決める形と、
// FormNote など関連アプリのリンク先は、段階4（英語版）でそろえます。
window.PC_LANGS = [
  {
    code: 'ja',
    label: '日本語',
    segment: '',
    entry: 'index.html',
    help: 'help.html',
    storageKey: 'pitchcount-v1',
    ui: null
  }
];

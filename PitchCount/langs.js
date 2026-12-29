// PitchCount の使える言語の一覧（1か所にまとめる）。
// 日本語・英語・スペイン語。言語を足すときは、この一覧に1行足し、
// data/<言語>/ui.js（画面の文言）・data/<言語>/rules.js（ルールの表示の文と出典。ui・rules に、その表を入れた
// window の名前を書く）と <言語>/ に入口ページを置きます（I18N.md の段階4・5）。
// 日本語は元の言語のため、画面の文言は app.js の UI_STRINGS.ja、ルールの文は RULE_TEXT.ja にあります。
// storageKey：保存キー（app.js の KEY はここから決める。pitchcount- で始まらない値は使わない）。
// share：共有の仕方（'line'＝LINEで送る。書かないときは端末の共有。日本語だけ LINE）。
// segment：入口のフォルダ（/PitchCount/ のあと。日本語は空）。label：言語の切りかえに出す名前。
window.PC_LANGS = [
  {
    code: 'ja',
    label: '日本語',
    segment: '',
    entry: 'index.html',
    help: 'help.html',
    storageKey: 'pitchcount-v1',
    share: 'line',
    ui: null,
    rules: null
  },
  {
    code: 'en',
    label: 'English',
    segment: 'en/',
    entry: 'en/index.html',
    help: 'en/help.html',
    storageKey: 'pitchcount-en-v1',
    ui: 'PC_UI_EN',
    rules: 'PC_RULES_EN'
  },
  {
    code: 'es',
    label: 'Español',
    segment: 'es/',
    entry: 'es/index.html',
    help: 'es/help.html',
    storageKey: 'pitchcount-es-v1',
    ui: 'PC_UI_ES',
    rules: 'PC_RULES_ES'
  }
];

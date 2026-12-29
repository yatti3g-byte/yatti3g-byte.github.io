// TapScore の使える言語の一覧（1か所にまとめる。PitchCount の langs.js と同じ形）。
// 日本語・英語・スペイン語。言語を足すときは、この一覧に1行足し、data/<言語>/engine.js（試合の文を作る言葉）・
// data/<言語>/ui.js（画面の文言）と <言語>/ に入口ページを置きます（TapScore/I18N.md の段階4・5）。
// スペイン語の入口（es/）は段階5d で出す。それまでスペイン語版は公開されない。
// 日本語は元の言語のため、言葉は app.js の ENGINE_TEXT.ja・UI_STRINGS.ja にあります。
// storagePrefix：保存キーの接頭辞（app.js の STORE_PREFIX はここから決める。tapscore- で始まらない値は使わない）。
// share：速報の送り方（'line'＝LINEで送る。書かないときは端末の共有。日本語だけ LINE。I18N.md 決定5）。
// reader：読み取りアプリの結果（HTML）を取り込むか（日本語だけ。I18N.md 決定8）。
// pitchcount：「PitchCount」のリンク先（同じ言語の入口）。
// segment：入口のフォルダ（/TapScore/ のあと。日本語は空）。label：言語の切りかえに出す名前。
// engine・ui：言語別データの表を入れた window の名前。
window.TS_LANGS = [
  {
    code: 'ja',
    label: '日本語',
    segment: '',
    entry: 'index.html',
    help: 'help.html',
    storagePrefix: 'tapscore-',
    share: 'line',
    reader: true,
    pitchcount: 'https://yatti3g-byte.github.io/PitchCount/',
    engine: null,
    ui: null
  },
  {
    code: 'en',
    label: 'English',
    segment: 'en/',
    entry: 'en/index.html',
    help: 'en/help.html',
    storagePrefix: 'tapscore-en-',
    pitchcount: 'https://yatti3g-byte.github.io/PitchCount/en/',
    engine: 'TS_ENGINE_TEXT_EN',
    ui: 'TS_UI_EN'
  },
  {
    code: 'es',
    label: 'Español',
    segment: 'es/',
    entry: 'es/index.html',
    help: 'es/help.html',
    storagePrefix: 'tapscore-es-',
    // PitchCount にはスペイン語版がまだないので、英語版へ（C4 でスペイン語版ができたら直す）
    pitchcount: 'https://yatti3g-byte.github.io/PitchCount/en/',
    engine: 'TS_ENGINE_TEXT_ES',
    ui: 'TS_UI_ES'
  }
];

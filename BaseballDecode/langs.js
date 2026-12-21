// BaseballDecode の使える言語の一覧（1か所にまとめる）。
// 新しい言語を足すときは、この一覧に1行足し、data/<言語>/ に
// terms.js・ui.js・diagram-labels.js を置き、<言語>/ に入口ページ
// （index.html・help.html）を作ります。手順は README の「新しい言語を足すとき」。
// 日本語は元の言語のため、画面の文言は app.js、図の言葉は diagrams.js にあります。
window.BD_LANGS = [
  {
    code: 'ja',
    label: '日本語',
    segment: '',
    entry: 'index.html',
    help: 'help.html',
    storagePrefix: 'baseballdecode-',
    formNote: '/form-note/',
    files: { terms: 'data/terms-*.js', ui: null, diagramLabels: null },
    globals: { terms: 'BD_TERMS', ui: null, diagramLabels: null }
  },
  {
    code: 'en',
    label: 'English',
    segment: 'en/',
    entry: 'en/index.html',
    help: 'en/help.html',
    storagePrefix: 'baseballdecode-en-',
    formNote: '/form-note-en/',
    files: { terms: 'data/en/terms.js', ui: 'data/en/ui.js', diagramLabels: 'data/en/diagram-labels.js' },
    globals: { terms: 'BD_TERMS_EN', ui: 'BD_UI_STRINGS_EN', diagramLabels: 'BD_DIAGRAM_LABELS_EN' }
  }
];
// 前の名前でも読めるようにする
window.BD_LANGUAGES = window.BD_LANGS;

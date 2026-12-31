// CoachSync の言語の一覧（CoachSync/I18N.md 段階4a）。入口ページの <html lang> の言語の行を使う。
// 言語を足すときは、この一覧に1行足し、data/<言語>/text.js（ドリル図鑑・見本の文。window の名前を text に書く）・
// data/<言語>/ui.js（画面の文言。window の名前を ui に書く）と <言語>/ に入口ページを置きます。
// - storagePrefix：保存キーの頭（日本語版は前のまま coachsync_。§6）
// - share：'line'（LINE用の文をコピー。日本語版だけ）か 'native'（端末の共有。できないときはコピー）
// - paper：'a4'（A4 縦1枚）か 'fit'（A4 でも Letter でも1枚に収まる大きさ。決定3）
// - bd：同じ言語の BaseballDecode の入口（語へのリンク先）
// - live：公開している言語。言語の切りかえ（その他のメニュー）に出す。公開するときに true にする
// - parse：利用者が入れた班分けメンバーやコーチ名を読み分ける決まり（app.js の MEMBER_PARSE）の言語
window.CS_LANGS = [
  { code: 'ja', label: '日本語', live: true, segment: '', storagePrefix: 'coachsync_', share: 'line', paper: 'a4', bd: '/BaseballDecode/', parse: 'ja', text: null, ui: null },
  { code: 'en', label: 'English', live: true, segment: 'en/', storagePrefix: 'coachsync_en_', share: 'native', paper: 'fit', bd: '/BaseballDecode/en/', parse: 'en', text: 'CS_TEXT_EN', ui: 'CS_UI_EN' },
  { code: 'es', label: 'Español', live: true, segment: 'es/', storagePrefix: 'coachsync_es_', share: 'native', paper: 'fit', bd: '/BaseballDecode/es/', parse: 'es', text: 'CS_TEXT_ES', ui: 'CS_UI_ES' }
];

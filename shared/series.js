/* DugoutTools：シリーズ一覧とフッター（DUGOUTTOOLS.md §2・§5）
 *
 * 台帳（名前・URL・一言説明）は、このファイルの APPS だけに持つ。
 * アプリを足すときは APPS に1行足せば、全アプリの一覧とフッターが変わる。
 *
 * 各ページに置くもの：
 *   <div id="dt-series"></div>
 *   <script src="/shared/series.js" defer></script>
 * フッター1行目に版を出すときは、div に data-version="0.27" のように付ける。
 * data-parts="foot" を付けると、一覧の欄（見出し・紹介文・データの一言・カード）とフッター2行目を出さず、
 * フッター1行目と応援リンクだけを出す（ポータルのように、ページ自身がアプリを並べているとき）。
 *
 * - 言語は <html lang> で決める（en… → 英語、es… → スペイン語、それ以外 → 日本語）
 * - 表示中のアプリは、URLのフォルダ名で見分けて、太字・リンクなしにする
 * - 画面を描き直すアプリでも、新しい #dt-series が現れたらそのつど描く
 */
(function () {
  'use strict';

  // §2 の台帳。並びは常にこの順。path が言語ごとに違うアプリは {ja,en,es}。
  // langs：その言語版があるか。ない言語のページでは (Japanese only) などを添える。
  var APPS = [
    { name: 'TapScore', path: '/TapScore/', langs: ['ja'],
      ja: '1球ずつタップして記録するスコアブック',
      en: 'A scorebook you keep one tap per pitch',
      es: 'Anotador de béisbol, un toque por lanzamiento' },
    { name: 'PitchCount', path: '/PitchCount/', langs: ['ja'],
      ja: '投げた球を1球ずつ記録し、制限まであと何球かを出す',
      en: "Logs every pitch thrown and shows how many are left under your league's limit",
      es: 'Registra cada lanzamiento y muestra cuántos quedan según el límite de tu liga' },
    { name: 'FormNote', path: { ja: '/form-note/', en: '/form-note-en/', es: '/form-note-es/' }, langs: ['ja', 'en', 'es'],
      ja: 'コマ送りと角度の測定で、フォームを確認',
      en: 'Check form with frame-by-frame video and angle tools',
      es: 'Revisa la técnica cuadro a cuadro y con medición de ángulos' },
    { name: 'ShotFind', path: '/ShotFind/', langs: ['ja'],
      ja: 'チームの試合写真から、わが子の写真を探す',
      en: 'Find photos of your child in team game photos',
      es: 'Encuentra las fotos de tu hijo entre las fotos del equipo' },
    { name: 'CoachSync', path: '/CoachSync/', langs: ['ja'],
      ja: '同時に進める練習メニューを組み立てる',
      en: 'Plan practice drills that run at the same time',
      es: 'Organiza ejercicios de práctica que se hacen al mismo tiempo' },
    { name: 'TapScorebook', path: '/TapScorebook/', langs: ['ja'],
      ja: 'スコアブックの書き方を、場面から引けるガイド',
      en: 'A scene-by-scene guide to keeping a scorebook',
      es: 'Guía para anotar el scorebook, buscando por jugada' }
  ];

  // §1 の文言
  var SUPPORT_URL = 'https://buymeacoffee.com/formnote';
  var TEXT = {
    ja: { title: 'DugoutToolsのアプリ', lead: '少年野球・中学野球の現場で使える、無料・登録なしの道具',
          note: '記録や写真を、こちらのサーバーに送ることはありません。外に出るのは、自分で共有したり、AIアプリに渡したりしたときだけです。',
          line: 'DugoutToolsのアプリ：', sep: ' ・ ', only: '', support: '☕ DugoutToolsを応援する' },
    en: { title: 'DugoutTools apps', lead: 'Free baseball tools for the dugout. No sign-up.',
          note: '', line: 'DugoutTools apps: ', sep: ' · ', only: ' (Japanese only)', support: '☕ Support DugoutTools' },
    es: { title: 'Apps de DugoutTools', lead: 'Herramientas de béisbol gratis, sin registro.',
          note: '', line: 'Apps de DugoutTools: ', sep: ' · ', only: ' (solo en japonés)', support: '☕ Apoya a DugoutTools' }
  };

  // 色は各アプリの変数を使う（§4 の名前がなければ旧名、なければ既定の色）
  var MUTED = 'var(--muted,var(--mute,var(--text-muted,#5f6962)))';
  var LINE = 'var(--line,var(--border,#d9d8d0))';
  var SURFACE = 'var(--surface,var(--panel,#fff))';
  var ACCENT = 'var(--accent,var(--acc,var(--primary,#2f7d4f)))';
  var LINK = 'var(--accent-text,' + ACCENT + ')';
  var CSS =
    '#dt-series{margin:24px 0 8px;font-size:14px;line-height:1.6}' +
    '#dt-series .dt-title{font-size:16px;margin:0 0 4px}' +
    '#dt-series .dt-lead{margin:0 0 4px;color:' + MUTED + '}' +
    '#dt-series .dt-note{margin:0 0 10px;font-size:13px;color:' + MUTED + '}' +
    '#dt-series .dt-list{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:8px}' +
    '#dt-series .dt-list li{margin:0;padding:0}' +
    '#dt-series .dt-app{display:block;min-height:44px;box-sizing:border-box;padding:9px 12px;border:1px solid ' + LINE + ';border-radius:12px;background:' + SURFACE + ';color:inherit;text-decoration:none}' +
    '#dt-series .dt-app .dt-name{color:' + LINK + ';text-decoration:underline;text-underline-offset:2px}' +
    '#dt-series .dt-app .dt-desc{display:block;font-size:13px;color:' + MUTED + '}' +
    '#dt-series .dt-here{background:var(--accent2,rgba(47,125,79,.14));border-color:' + ACCENT + '}' +
    '#dt-series .dt-here .dt-name{color:inherit;font-weight:700;text-decoration:none}' +
    '#dt-series .dt-foot{margin-top:20px;text-align:center;font-size:13px;color:' + MUTED + '}' +
    '#dt-series .dt-foot p{margin:2px 0}' +
    '#dt-series .dt-foot a{color:' + LINK + '}' +
    '#dt-series .dt-foot b{color:inherit}' +
    '#dt-series .dt-support a{display:inline-block;padding:10px 4px}';

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pageLang() {
    var l = (document.documentElement.getAttribute('lang') || '').toLowerCase();
    return l.indexOf('en') === 0 ? 'en' : l.indexOf('es') === 0 ? 'es' : 'ja';
  }
  function pathOf(app, lang) {
    if (typeof app.path === 'string') return app.path;
    return app.path[lang] || app.path.ja;
  }
  function allPaths(app) {
    if (typeof app.path === 'string') return [app.path];
    return Object.keys(app.path).map(function (k) { return app.path[k]; });
  }
  // 表示中のアプリ：URLの最初のフォルダ名（大文字・小文字も区別）で見分ける
  function currentApp() {
    var seg = '/' + (location.pathname.split('/')[1] || '') + '/';
    for (var i = 0; i < APPS.length; i++) {
      if (allPaths(APPS[i]).indexOf(seg) >= 0) return APPS[i];
    }
    return null;
  }

  function html(el) {
    var lang = pageLang(), T = TEXT[lang], me = currentApp();
    var ver = el.getAttribute('data-version');
    var label = function (a) { return a.langs.indexOf(lang) < 0 ? T.only : ''; };

    var list = APPS.map(function (a) {
      var body = '<span class="dt-name">' + esc(a.name) + '</span>' + esc(label(a)) +
                 '<span class="dt-desc">' + esc(a[lang]) + '</span>';
      return '<li>' + (a === me
        ? '<div class="dt-app dt-here" aria-current="page">' + body + '</div>'
        : '<a class="dt-app" href="' + pathOf(a, lang) + '" target="_blank" rel="noopener">' + body + '</a>') + '</li>';
    }).join('');

    var line = APPS.map(function (a) {
      return (a === me ? '<b>' + esc(a.name) + '</b>'
        : '<a href="' + pathOf(a, lang) + '" target="_blank" rel="noopener">' + esc(a.name) + '</a>') + esc(label(a));
    }).join(T.sep);

    var first = me ? esc(me.name) + (ver ? ' ' + esc(ver) : '') + ' · DugoutTools' : 'DugoutTools';
    var support = '<p class="dt-support"><a href="' + SUPPORT_URL + '" target="_blank" rel="noopener">' + esc(T.support) + '</a></p>';

    if (el.getAttribute('data-parts') === 'foot') {
      return '<div class="dt-foot"><p>' + first + '</p>' + support + '</div>';
    }

    return '<section class="dt-list-wrap" aria-label="' + esc(T.title) + '">' +
        '<h2 class="dt-title">' + esc(T.title) + '</h2>' +
        '<p class="dt-lead">' + esc(T.lead) + '</p>' +
        (T.note ? '<p class="dt-note">' + esc(T.note) + '</p>' : '') +
        '<ul class="dt-list">' + list + '</ul>' +
      '</section>' +
      '<div class="dt-foot">' +
        '<p>' + first + '</p>' +
        '<p>' + esc(T.line) + line + '</p>' +
        support +
      '</div>';
  }

  function addStyle() {
    if (document.getElementById('dt-series-style')) return;
    var s = document.createElement('style');
    s.id = 'dt-series-style';
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  function fill() {
    var el = document.getElementById('dt-series');
    if (!el || el.getAttribute('data-dt-done')) return;
    el.setAttribute('data-dt-done', '1');
    addStyle();
    el.innerHTML = html(el);
  }

  function start() {
    fill();
    // 画面を描き直すアプリ（TapScore・PitchCount など）では、#dt-series が作り直されるので見張る
    if (window.MutationObserver) {
      new MutationObserver(fill).observe(document.documentElement, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();

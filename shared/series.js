/* DugoutTools：シリーズ一覧とフッター（DUGOUTTOOLS.md §2・§5）
 *
 * 台帳（名前・URL・一言説明）は、このファイルの APPS だけに持つ。
 * アプリを足すときは APPS に1行足せば、全アプリの一覧とフッターが変わる。
 *
 * 各ページに置くもの：
 *   <div id="dt-series"></div>
 *   <script src="/shared/series.js" defer></script>
 * フッター1行目に版を出すときは、div に data-version="0.27" のように付ける。
 * 更新日を出すときは、data-updated="2026-12-30" のように付ける（アプリの本体のページ。直し忘れは tools/check/check-updated.mjs が止める）。
 * 出すもの：一覧の欄（見出し・紹介文・カード）＋フッター（{App} X.Y · DugoutTools（専用ページへのリンク）／紹介ボタン／応援の一文とリンク）。
 * 応援リンクは1ページに1つ（ここで出す）。ページに独自の応援欄を作らない。
 * data-parts="foot" を付けると、一覧の欄を出さず、フッターだけを出す
 * （ポータルのように、ページ自身がアプリを並べているとき）。
 *
 * 紹介ボタン（DUGOUTTOOLS.md §7）：アプリの名前・一言説明・公開URLだけを送る。
 * 記録・写真・名前など、利用者のデータは入れない。
 * 共有・コピーは /shared/share.v1.js（DTShare）を使う。読みこめないときは
 * 従来処理で動く（navigator.share が使えない端末では、文をクリップボードにコピーする）。
 *
 * - 言語は <html lang> で決める（en… → 英語、es… → スペイン語、それ以外 → 日本語）
 * - 表示中のアプリは、URLのフォルダ名で見分けて、太字・リンクなしにする
 * - 画面を描き直すアプリでも、新しい #dt-series が現れたらそのつど描く
 */
(function () {
  'use strict';

  // §2 の台帳。並びは常にこの順（試合の記録 → 練習と指導 → 試合のあと。Issue #232）。path が言語ごとに違うアプリは {ja,en,es}。
  // langs：その言語版があるか。ない言語のページでは (Japanese only) などを添える。
  // group：§2 のまとまり（game 試合の記録／practice 練習と指導／after 試合のあと）。short：§2 の一言説明の短い形（一覧で使う）。
  var APPS = [
    { name: 'TapScore', group: 'game', short: { ja: 'スコアブック', en: 'Scorebook', es: 'Anotador' },
      path: { ja: '/TapScore/', en: '/TapScore/en/', es: '/TapScore/es/' }, langs: ['ja', 'en', 'es'],
      ja: '1球ずつタップして記録するスコアブック',
      en: 'A scorebook you keep one tap per pitch',
      es: 'Anotador de béisbol, un toque por lanzamiento' },
    { name: 'PitchCount', group: 'game', short: { ja: '球数カウンター', en: 'Pitch counter', es: 'Contador de lanzamientos' },
      path: { ja: '/PitchCount/', en: '/PitchCount/en/', es: '/PitchCount/es/' }, langs: ['ja', 'en', 'es'],
      ja: '投げた球を1球ずつ記録し、制限まであと何球かを出す',
      en: "Logs every pitch thrown and shows how many are left under your league's limit",
      es: 'Registra cada lanzamiento y muestra cuántos quedan según el límite de tu liga' },
    { name: 'TapScorebook', group: 'game', short: { ja: 'スコアの書き方', en: 'How to score tricky plays', es: 'Cómo anotar jugadas difíciles' },
      path: '/TapScorebook/', langs: ['ja'],
      ja: '迷ったプレーの記号と書き方を、場面から引けるガイド',
      en: 'Look up how to mark tricky plays in a scorebook, by situation',
      es: 'Busca cómo anotar jugadas difíciles en el scorebook, por situación' },
    { name: 'CoachSync', group: 'practice', short: { ja: '練習メニュー作り', en: 'Practice planner', es: 'Planificador de práctica' },
      path: { ja: '/CoachSync/', en: '/CoachSync/en/', es: '/CoachSync/es/' }, langs: ['ja', 'en', 'es'],
      ja: '同時に進める練習メニューを組み立てる',
      en: 'Plan practice drills that run at the same time',
      es: 'Organiza ejercicios de práctica que se hacen al mismo tiempo' },
    { name: 'BaseballDecode', group: 'practice', short: { ja: '野球用語の翻訳', en: 'Coaching phrases decoded', es: 'Frases de entrenador explicadas' },
      path: { ja: '/BaseballDecode/', en: '/BaseballDecode/en/', es: '/BaseballDecode/es/' }, langs: ['ja', 'en', 'es'],
      ja: '指導の言葉を、体の動きと練習に訳す野球用語辞典',
      en: 'Turns coaching phrases into body movements and drills',
      es: 'Traduce las frases de los entrenadores a movimientos y ejercicios' },
    { name: 'PlayRead', group: 'practice', short: { ja: '状況判断の練習', en: 'Game-sense practice', es: 'Práctica de decisiones' },
      path: '/PlayRead/', langs: ['ja'],
      ja: '野球の状況判断や戦術を、シミュレーションで体験するアプリ',
      en: 'Practice baseball decisions with simulated game situations',
      es: 'Practica decisiones de béisbol con situaciones de juego simuladas' },
    { name: 'FormNote', group: 'practice', short: { ja: 'フォームの確認', en: 'Form check', es: 'Revisión de técnica' },
      path: { ja: '/form-note/', en: '/form-note-en/', es: '/form-note-es/' }, langs: ['ja', 'en', 'es'],
      ja: '打撃・投球のフォームを、2画面比較・コマ送り・角度測定で確認',
      en: 'Check batting and pitching form with side-by-side video, frame-by-frame and angle tools',
      es: 'Revisa la técnica de bateo y pitcheo con dos videos lado a lado, cuadro a cuadro y medición de ángulos' },
    { name: 'ShotFind', group: 'after', short: { ja: 'わが子の写真探し', en: 'Find your child\'s photos', es: 'Fotos de tu hijo' },
      path: '/ShotFind/', langs: ['ja'],
      ja: 'チームの試合写真から、わが子の写真を探す',
      en: 'Find photos of your child in team game photos',
      es: 'Encuentra las fotos de tu hijo entre las fotos del equipo' }
  ];

  // §1 の文言
  var SUPPORT_URL = 'https://buymeacoffee.com/formnote';
  var SITE = 'https://yatti3g-byte.github.io';
  var SERIES_PATH = '/DugoutTools/';   // シリーズの専用ページ（PORTAL.md §7）
  var TEXT = {
    ja: { updated: '更新日', title: 'DugoutToolsのアプリ', lead: '少年野球・中学野球の現場で使える、無料・登録なしの道具', only: '',
          ask: '無料・広告なし、個人で作っています。応援は任意です。',
          support: '☕ 応援する', here: 'このアプリ',
          groups: { game: '試合の記録', practice: '練習と指導', after: '試合のあと' },
          share: '📣 このアプリを紹介する', shareSeries: '📣 DugoutToolsを紹介する',
          pitch: '無料・登録なしで、ブラウザで使えます。', sep: '：', end: '。',
          copied: 'コピーしました。LINEなどに貼り付けて送れます。',
          copyFail: 'コピーできませんでした。下の文を長押ししてコピーしてください。' },
    en: { updated: 'Updated', title: 'DugoutTools apps', lead: 'Free baseball tools for the dugout. No sign-up.', only: ' (Japanese only)',
          ask: 'Free, ad-free, and made by one person. Support is optional.',
          support: '☕ Support', here: 'This app',
          groups: { game: 'Game records', practice: 'Practice & coaching', after: 'After the game' },
          share: '📣 Share this app', shareSeries: '📣 Share DugoutTools',
          pitch: 'Free, no sign-up, runs in your browser.', sep: ': ', end: '. ',
          copied: 'Copied. You can paste it into any message.',
          copyFail: 'Could not copy. Please copy the text below.' },
    es: { updated: 'Actualizado', title: 'Apps de DugoutTools', lead: 'Herramientas de béisbol gratis, sin registro.', only: ' (solo en japonés)',
          ask: 'Gratis, sin anuncios y hecho por una sola persona. El apoyo es opcional.',
          support: '☕ Apoyar', here: 'Esta app',
          groups: { game: 'Registro del partido', practice: 'Práctica y entrenamiento', after: 'Después del partido' },
          share: '📣 Compartir esta app', shareSeries: '📣 Compartir DugoutTools',
          pitch: 'Gratis, sin registro y funciona en el navegador.', sep: ': ', end: '. ',
          copied: 'Copiado. Puedes pegarlo en cualquier mensaje.',
          copyFail: 'No se pudo copiar. Copia el texto de abajo.' }
  };

  // 色は各アプリの変数を使う（§4 の名前がなければ旧名、なければ既定の色）
  var MUTED = 'var(--muted,var(--mute,var(--text-muted,CanvasText)))';
  var LINE = 'var(--line,var(--border,CanvasText))';
  var SURFACE = 'var(--surface,var(--panel,Canvas))';
  var ACCENT = 'var(--accent,var(--acc,var(--primary,#2f7d4f)))';
  var LINK = 'var(--accent-text,LinkText)';
  var CSS =
    '#dt-series{margin:24px 0 8px;font-size:14px;line-height:1.6;text-align:left}' +
    '#dt-series .dt-title{font-size:16px;margin:0}' +
    '#dt-series .dt-group{margin:12px 0 2px;font-size:13px;font-weight:700;color:' + MUTED + '}' +
    '#dt-series .dt-list{list-style:none;margin:0;padding:0;display:grid;column-gap:16px}' +
    '@media (min-width:600px){#dt-series .dt-list{grid-template-columns:1fr 1fr}}' +
    '#dt-series .dt-list li{margin:0;padding:0;border-top:1px solid ' + LINE + '}' +
    '#dt-series .dt-app{display:flex;flex-wrap:wrap;align-items:center;column-gap:10px;min-height:44px;box-sizing:border-box;padding:6px 4px;color:inherit;text-decoration:none}' +
    '#dt-series .dt-app .dt-name{color:' + LINK + ';text-decoration:underline;text-underline-offset:2px;font-weight:700}' +
    '#dt-series .dt-app .dt-desc{font-size:13px;color:' + MUTED + '}' +
    '#dt-series .dt-here .dt-name{color:var(--ink,CanvasText);text-decoration:none}' +
    '#dt-series .dt-here-tag{font-size:12px;font-weight:700;padding:0 8px;border-radius:999px;background:var(--accent2,Canvas);color:' + LINK + '}' +
    '#dt-series .dt-foot{margin-top:16px;font-size:13px;color:' + MUTED + '}' +
    '#dt-series .dt-foot p{margin:0}' +
    '#dt-series .dt-foot a{color:' + LINK + '}' +
    '#dt-series .dt-home{display:inline-flex;align-items:center;min-height:44px;box-sizing:border-box}' +
    '#dt-series .dt-actions{display:flex;flex-wrap:wrap;gap:8px;margin:4px 0 6px}' +
    '#dt-series .dt-actions button,#dt-series .dt-support{display:inline-flex;align-items:center;min-height:44px;padding:8px 16px;box-sizing:border-box;border:1px solid ' + LINE + ';border-radius:10px;background:' + SURFACE + ';color:var(--ink,inherit);font:inherit;font-size:14px;font-weight:700;text-decoration:none;cursor:pointer}' +
    '#dt-series .dt-actions button:focus-visible,#dt-series .dt-support:focus-visible{outline:3px solid ' + ACCENT + ';outline-offset:2px}' +
    '#dt-series .dt-share-msg{margin:0 0 6px;font-size:13px;color:' + MUTED + '}' +
    '#dt-series .dt-share-msg:empty{display:none}' +
    '#dt-series .dt-share-text{display:block;margin:0 0 6px;max-width:100%;padding:8px;border:1px dashed ' + LINE + ';border-radius:10px;font-size:13px;white-space:pre-wrap;word-break:break-all;user-select:all;-webkit-user-select:all}';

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

  // 紹介する中身：アプリならその名前・一言説明・公開URL（その言語の版）。ほか（ポータルと /DugoutTools/）はシリーズ。送るのは /DugoutTools/ の URL
  function shareInfo(el) {
    var lang = pageLang(), T = TEXT[lang], me = currentApp();
    if (me) {
      return { label: T.share, title: me.name, text: me.name + T.sep + me[lang].replace(/[。.]$/, '') + T.end + T.pitch,
               url: SITE + pathOf(me, lang) };
    }
    return { label: TEXT.ja.shareSeries, title: 'DugoutTools', text: TEXT.ja.lead, url: SITE + SERIES_PATH };
  }

  // shared/share.v1.js が読み込めないときの予備（今までのコピー処理）
  function copyText(s) {
    if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
      return navigator.clipboard.writeText(s);
    }
    return new Promise(function (ok, ng) {
      var ta = document.createElement('textarea');
      ta.value = s; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.top = '-1000px';
      document.body.appendChild(ta); ta.select();
      var done = false;
      try { done = document.execCommand('copy'); } catch (e) { done = false; }
      document.body.removeChild(ta);
      if (done) ok(); else ng(new Error('copy'));
    });
  }

  function onShare(el) {
    var info = shareInfo(el), T = TEXT[pageLang()];
    var msg = el.querySelector('.dt-share-msg');
    var all = info.text + '\n' + info.url;
    var say = function (t, showText) {
      if (!msg) return;
      msg.textContent = t;
      if (showText) {
        var box = document.createElement('span');
        box.className = 'dt-share-text';
        box.textContent = all;
        msg.appendChild(box);
      }
    };
    say('');
    var fallback = function () {
      if (window.DTShare && typeof window.DTShare.copy === 'function') {
        window.DTShare.copy(all).then(function (ok) {
          if (ok) say(T.copied); else say(T.copyFail, true);
        });
      } else {
        copyText(all).then(function () { say(T.copied); }, function () { say(T.copyFail, true); });
      }
    };
    // 共有が使えない端末では、ボタンを押した流れの中でコピーを始める
    if (!navigator.share) { fallback(); return; }
    // 共有はボタンを押した流れの中で始める（await の前に呼ぶ）。
    // 共有の画面では、本文（text）とURL（url）を分けて渡す（URLが2回入らないように）
    var sharePromise;
    if (window.DTShare && typeof window.DTShare.share === 'function') {
      sharePromise = window.DTShare.share({ title: info.title, text: info.text, url: info.url });
    } else if (navigator.share) {
      // shared/share.v1.js が読み込めないときの予備（今までの共有処理）
      try {
        sharePromise = navigator.share({ title: info.title, text: info.text, url: info.url }).then(
          function () { return 'shared'; },
          function (e) { return e && e.name === 'AbortError' ? 'cancelled' : 'failed'; });
      } catch (e) {
        sharePromise = Promise.resolve(e && e.name === 'AbortError' ? 'cancelled' : 'failed');
      }
    } else {
      sharePromise = Promise.resolve('unsupported');
    }
    sharePromise.then(function (result) {
      if (result === 'shared' || result === 'cancelled') return;   // 送れた／利用者が閉じただけ
      fallback();   // 共有なし・共有の失敗はコピーに回す
    });
  }

  function html(el) {
    var lang = pageLang(), T = TEXT[lang], me = currentApp();
    var ver = el.getAttribute('data-version');
    var label = function (a) { return a.langs.indexOf(lang) < 0 ? T.only : ''; };

    // まとまりごとに、1行ずつ（名前＋短い形）。自分は「このアプリ」の印を付け、リンクにしない
    var row = function (a) {
      var body = '<span class="dt-name">' + esc(a.name) + '</span>' + (label(a) ? '<span class="dt-desc">' + esc(label(a).trim()) + '</span>' : '') +
                 (a === me ? '<span class="dt-here-tag">' + esc(T.here) + '</span>' : '') +
                 '<span class="dt-desc">' + esc(a.short[lang]) + '</span>';
      return '<li>' + (a === me
        ? '<div class="dt-app dt-here" aria-current="page">' + body + '</div>'
        : '<a class="dt-app" href="' + pathOf(a, lang) + '" target="_blank" rel="noopener">' + body + '</a>') + '</li>';
    };
    var groups = ['game', 'practice', 'after'].map(function (g) {
      return '<h3 class="dt-group">' + esc(T.groups[g]) + '</h3>' +
        '<ul class="dt-list">' + APPS.filter(function (a) { return a.group === g; }).map(row).join('') + '</ul>';
    }).join('');

    // 1行目：アプリ名と版・更新日・シリーズ名。アプリのページでは、シリーズ名を専用ページ（日本語だけ）へのリンクにする。記録中の画面を残すため、一覧と同じく新しいタブで開く
    var day = el.getAttribute('data-updated') || '';
    var updated = /^\d{4}-\d{2}-\d{2}$/.test(day) ? '<span class="dt-updated">' + esc(T.updated) + ' <time datetime="' + day + '">' + day + '</time></span> · ' : '';
    var meta = me
      ? esc(me.name) + (ver ? ' ' + esc(ver) : '') + ' · ' + updated + '<a class="dt-home" href="' + SERIES_PATH + '" hreflang="ja" target="_blank" rel="noopener">DugoutTools</a>' + esc(T.only)
      : updated.replace(/ · $/, '');
    // ポータルなど、アプリの外のページは見出しに DugoutTools があるので、1行目を出さない（更新日があるときだけ出す）
    var foot = '<div class="dt-foot">' + (meta ? '<p class="dt-meta">' + meta + '</p>' : '') +
      '<div class="dt-actions"><button type="button" data-dt-share>' + esc(shareInfo(el).label) + '</button>' +
      '<a class="dt-support" href="' + SUPPORT_URL + '" target="_blank" rel="noopener">' + esc(T.support) + '</a></div>' +
      '<p class="dt-share-msg" role="status" aria-live="polite"></p>' +
      '<p class="dt-ask">' + esc(T.ask) + '</p></div>';

    if (el.getAttribute('data-parts') === 'foot') return foot;

    return '<section class="dt-list-wrap" aria-label="' + esc(T.title) + '">' +
        '<h2 class="dt-title">' + esc(T.title) + '</h2>' + groups +
      '</section>' + foot;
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
    var btn = el.querySelector('[data-dt-share]');
    if (btn) btn.addEventListener('click', function () { onShare(el); });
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

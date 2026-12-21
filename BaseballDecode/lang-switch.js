// BaseballDecode の言語の切りかえ（ヘッダーの右上）。
// 使える言語の一覧は langs.js（window.BD_LANGS）から読みます。
// 言語を足すときは langs.js に1行足し、その言語の入口ページを作ります。
// 今の言語は太字・リンクなし、もう一方は同じページの相手言語へのリンクにします。
// 開いている語（#bat-017 など）のハッシュは、移るときにそのまま付けます。
(function () {
  var LANGUAGES = (Array.isArray(window.BD_LANGS) && window.BD_LANGS.length)
    ? window.BD_LANGS
    : [
      { code: 'ja', label: '日本語', segment: '' },
      { code: 'en', label: 'English', segment: 'en/' }
    ];
  window.BD_LANGUAGES = LANGUAGES;

  function pageRoot() {
    var path = location.pathname.replace(/help\.html$/, '');
    for (var i = 0; i < LANGUAGES.length; i++) {
      var segment = LANGUAGES[i].segment;
      if (segment && path.slice(-segment.length - 1) === '/' + segment) {
        path = path.slice(0, path.length - segment.length);
        break;
      }
    }
    if (path.slice(-1) !== '/') path += '/';
    return path;
  }

  function hrefFor(lang) {
    var isHelp = /\/help\.html$/.test(location.pathname);
    return pageRoot() + lang.segment + (isHelp ? 'help.html' : '') + location.hash;
  }

  function updateHrefs(nav) {
    var links = nav.querySelectorAll('a[data-lang]');
    for (var i = 0; i < links.length; i++) {
      var code = links[i].getAttribute('data-lang');
      for (var j = 0; j < LANGUAGES.length; j++) {
        if (LANGUAGES[j].code === code) links[i].href = hrefFor(LANGUAGES[j]);
      }
    }
  }

  function render() {
    var navs = document.querySelectorAll('[data-lang-switch]');
    for (var n = 0; n < navs.length; n++) renderInto(navs[n]);
  }

  function renderInto(nav) {
    var current = (document.documentElement.lang || 'ja').slice(0, 2);
    nav.textContent = '';
    LANGUAGES.forEach(function (lang, index) {
      if (index > 0) {
        var sep = document.createElement('span');
        sep.className = 'bd-lang-sep';
        sep.setAttribute('aria-hidden', 'true');
        sep.textContent = '｜';
        nav.appendChild(sep);
      }
      var el;
      if (lang.code === current) {
        el = document.createElement('strong');
        el.setAttribute('aria-current', 'true');
      } else {
        el = document.createElement('a');
        el.href = hrefFor(lang);
        el.setAttribute('hreflang', lang.code);
        el.setAttribute('data-lang', lang.code);
        // カードを開くとハッシュが pushState で変わる（hashchange は来ない）ため、
        // 押した瞬間のハッシュでリンク先を作り直す
        el.addEventListener('click', function () { el.href = hrefFor(lang); });
      }
      el.lang = lang.code;
      el.textContent = lang.label;
      nav.appendChild(el);
    });
    window.addEventListener('hashchange', function () { updateHrefs(nav); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', render);
  } else {
    render();
  }
})();

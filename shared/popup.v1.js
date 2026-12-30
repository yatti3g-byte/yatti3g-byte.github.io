/* DugoutTools 共通：ポップアップの閉じ方（v1）。決まりは DUGOUTTOOLS.md §4「ポップアップ」
 *
 *   DTPopup.watch(要素, { isOpen, close, outside })   ページの読み込み時に、ポップアップごとに1回呼ぶ
 *     isOpen()   開いているか。省くと「hidden 属性も hidden クラスもない」
 *     close()    閉じる処理（アプリのもの。✕や「やめる」と同じにする）
 *     outside    外側（暗い所＝要素そのもの）を押したら閉じるか。true／false か、それを返す関数。省くと true
 *   DTPopup.sync()   開いた・閉じたことを今すぐ反映する（ふつうは自動。開いた直後に URL を変えるアプリだけが使う）
 *   DTPopup.release()   画面の移動を自分で履歴に足すアプリ（TapScore）用。移動の直前に呼ぶ。
 *     閉じたばかりで残っている、ポップアップの分の履歴の数を返し、部品はそれを戻さない。
 *     1つ進むときは pushState のかわりに replaceState、戻るときはその数もいっしょに戻る。
 *     null のときは、部品が履歴を戻している途中。少し待って呼び直す
 *
 * すること
 * - 戻る（Android の戻るボタン・iPhone のスワイプ・ブラウザの戻る）：いちばん上のポップアップだけを閉じる。
 *   開くと履歴を1つ足し（URL は変えない）、✕などで閉じたときは足した分を戻す
 * - Esc：いちばん上のポップアップを閉じる
 * - 閉じたら、開く前に押したボタンへフォーカスを戻す
 * 開く・閉じるの見た目はアプリが持つ。この部品がなくても、✕や「やめる」では閉じられる。保存や通信はしない。
 */
(function () {
  'use strict';
  if (window.DTPopup) return;
  var items = [], stack = [], depth = 0, moving = 0, timer = 0, leaving = 0, scrollMode = 'auto', lastOutside = null;
  var KEY = 'dtPopup', on = !!(window.history && history.pushState);

  function stateDepth() { var s = history.state; return s && typeof s === 'object' && s[KEY] > 0 ? s[KEY] : 0; }
  function push() {
    var s = history.state && typeof history.state === 'object' ? Object.assign({}, history.state) : {};
    // 足す前の場所にも 0 の印を付ける（印のない場所へ動いたら、戻るではなく、ページの中のリンク #… で進んだとわかる）
    try {
      if (!(KEY in s)) { s[KEY] = 0; history.replaceState(s, ''); }
      // 履歴を戻したときに、ブラウザがスクロールの位置を開く前に戻さないようにする（閉じるときにアプリが動かした位置を保つ）
      if (!depth) { scrollMode = history.scrollRestoration; history.scrollRestoration = 'manual'; }
      s[KEY] = depth + 1; history.pushState(s, ''); depth++; return true;
    } catch (e) { on = false; return false; }
  }
  // 履歴に足した数を、開いているポップアップの数にそろえる
  function settle() {
    if (!on || moving || leaving) return;
    while (depth < stack.length) if (!push()) return;
    // 閉じてすぐ別のポップアップを開くことがあるので、少し待ってから戻す
    if (depth > stack.length && !timer) timer = setTimeout(function () {
      timer = 0;
      if (moving || leaving || depth <= stack.length) return;
      var n = depth - stack.length;
      // 戻る処理の知らせ（popstate）が来ないときのために、時間でも元に戻す
      moving = setTimeout(function () { moving = 0; depth = stateDepth(); settle(); }, 1000);
      history.go(-n);
    }, 0);
  }
  function release() {
    sync();
    if (moving) return null;
    var n = depth - stack.length;
    if (!on || n <= 0) return 0;
    clearTimeout(timer); timer = 0; depth -= n;
    if (!depth) history.scrollRestoration = scrollMode;
    return n;
  }
  function inside(el, node) { return !!node && (el === node || el.contains(node)); }
  function opened(it, heir) {
    stack.push(it);
    // ポップアップを閉じて、すぐ別のポップアップを開いたときは、もとのボタンを引きつぐ
    it.opener = heir && inside(heir.el, lastOutside) ? heir.opener : lastOutside;
    if (!inside(it.el, document.activeElement)) {
      var box = it.el.matches('[role="dialog"]') ? it.el : it.el.querySelector('[role="dialog"]') || it.el;
      if (!box.hasAttribute('tabindex')) { box.tabIndex = -1; box.style.outline = 'none'; }
      try { box.focus({ preventScroll: true }); } catch (e) {}
    }
  }
  function closed(it) {
    if (stack.indexOf(it) < 0) return;
    stack.splice(stack.indexOf(it), 1);
    var a = document.activeElement, o = it.opener;
    // アプリが先に別の所へフォーカスを移していたら、さわらない
    if ((!a || a === document.body || inside(it.el, a)) && o && o.isConnected) { try { o.focus({ preventScroll: true }); } catch (e) {} }
  }
  function sync() {
    var gone = null;
    items.forEach(function (it) { if (stack.indexOf(it) >= 0 && !it.isOpen()) { closed(it); gone = it; } });
    items.forEach(function (it) { if (it.isOpen() && stack.indexOf(it) < 0) opened(it, gone); });
    settle();
  }
  function top() { return stack[stack.length - 1]; }

  function watch(el, opt) {
    if (!el || !opt || typeof opt.close !== 'function') return;
    var it = { el: el, close: opt.close, outside: opt.outside === undefined ? true : opt.outside, opener: null,
      isOpen: opt.isOpen || function () { return !el.hidden && !el.classList.contains('hidden'); } };
    items.push(it);
    new MutationObserver(sync).observe(el, { attributes: true, attributeFilter: ['class', 'hidden', 'open'] });
    el.addEventListener('click', function (e) {
      if (e.target !== el || !it.isOpen()) return;
      if (typeof it.outside === 'function' ? it.outside() : it.outside) { it.close(); sync(); }
    });
    sync();
  }

  function remember(e) {
    var t = e.target && e.target.closest && e.target.closest('button,a,summary,input,select,textarea,[tabindex],[role="button"]');
    if (t && !stack.some(function (it) { return inside(it.el, t); })) lastOutside = t;
    // ポップアップの上に別のポップアップを開くとき
    else if (t && stack.length) lastOutside = t;
  }
  document.addEventListener('click', remember, true);
  document.addEventListener('focusin', function (e) { if (!stack.length) remember(e); }, true);

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || e.isComposing) return;
    sync();
    var it = top(); if (!it) return;
    e.preventDefault(); e.stopImmediatePropagation();
    it.close(); sync();
  }, true);

  window.addEventListener('popstate', function () {
    depth = stateDepth();
    if (!depth && KEY in (history.state || {})) history.scrollRestoration = scrollMode;
    if (moving) { clearTimeout(moving); moving = 0; settle(); return; } // この部品が戻した分
    // 開いたまま #… のリンクで進んだとき：閉じずに、アプリの hashchange の処理（別のカードを開くなど）に任せる
    if (stack.length && location.hash && !(history.state && typeof history.state === 'object' && KEY in history.state)) { setTimeout(sync, 50); return; }
    while (stack.length > depth) {
      var it = top();
      it.close();
      if (it.isOpen()) break; // 閉じなかった（アプリが止めた）ときは、下の sync で履歴を足し直す
      closed(it);
    }
    sync();
  });

  // 閉じるのと同時に別のページへ移る・読み込み直すとき：ここで履歴を戻すと、その移動を取り消してしまうので戻さない。
  // 残った分は、このページにもどったとき（load・pageshow）に戻す。移動しなかったとき（ダウンロードなど）は、少し待って戻す
  function stay() { clearTimeout(leaving); leaving = 0; settle(); }
  function leave() { clearTimeout(leaving); leaving = setTimeout(stay, 3000); }
  window.addEventListener('beforeunload', leave);
  if (window.navigation && navigation.addEventListener) navigation.addEventListener('navigate', function (e) {
    if (e.navigationType !== 'traverse' && !e.hashChange && !e.destination.sameDocument && e.downloadRequest == null) leave();
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted) { depth = stateDepth(); stay(); } });

  // 開いたまま読み込み直したとき：ポップアップはもう無いので、足した分を戻す
  if (on) depth = stateDepth();
  if (depth) window.addEventListener('load', function () { settle(); });

  window.DTPopup = { watch: watch, sync: sync, release: release };
})();

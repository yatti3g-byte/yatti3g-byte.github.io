/* PlayRead：場面とポジションを選んで「打球の前に、どう動く？」を答える（選手）。
   起きたことから場面を探し、打つ前の立ち位置と、打ったあとの主な人の動きを見る（指導者）。通信はしない。
   場面は data/scenes.js。打つ前の立ち位置は BaseballDecode の判断の表（/BaseballDecode/data/positioning.js）から引く。
   PR_PLAY（下）は tools/check/playread.test.js でも使う */
(function (root) {
  'use strict';
  var D = root.PR_DATA;

  /* ---------- 判断の表を引く・記録の形 ---------- */
  function runnersKey(r) { return r.slice().sort().join(','); }
  // ランナー・アウト・試合の状況に当てはまる行。表がない・当てはまらないときは null
  function preRow(runners, outs, late) {
    var t = root.BD_POSITIONING;
    if (!t || !Array.isArray(t.rows)) return null;
    var k = runnersKey(runners);
    return t.rows.filter(function (r) {
      return runnersKey(r.runners) === k && r.outs.indexOf(outs) >= 0 && (r.late === null || r.late === late);
    })[0] || null;
  }
  function plain(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }
  // 前の版（v1）の記録 {場面: 選択肢} を、今の形 {"場面/人": 選択肢} に読みかえる。読めない値は捨てる
  function upgrade(v, scenes) {
    var out = {};
    if (!plain(v) || !plain(v.answers)) return out;
    Object.keys(v.answers).forEach(function (k) {
      var id = v.answers[k], sceneId = k, pos;
      if (v.v === 1) { var s0 = sceneOf(scenes, k); pos = s0 && s0.primary; }
      else { var i = k.indexOf('/'); sceneId = k.slice(0, i); pos = k.slice(i + 1); }
      var s = sceneOf(scenes, sceneId), w = s && pos && s.who[pos];
      if (w && w.choices.some(function (c) { return c[0] === id; })) out[sceneId + '/' + pos] = id;
    });
    return out;
  }
  function sceneOf(scenes, id) { return scenes.filter(function (s) { return s.id === id; })[0]; }
  root.PR_PLAY = { preRow: preRow, upgrade: upgrade };
  if (typeof document === 'undefined') return;

  /* ---------- 言葉 ---------- */
  var NAME = { P: 'ピッチャー', C: 'キャッチャー', '1B': 'ファースト', '2B': 'セカンド', SS: 'ショート', '3B': 'サード', LF: 'レフト', CF: 'センター', RF: 'ライト',
    MI: 'セカンド・ショート', R1: '一塁ランナー', R2: '二塁ランナー', R3: '三塁ランナー', BR: 'バッターランナー' };
  var BASE = { B1: '一塁', B2: '二塁', B3: '三塁' };
  function runnersText(r) {
    if (!r.length) return 'ランナーなし';
    if (r.length === 3) return '満塁';
    return 'ランナー ' + r.slice().sort().map(function (b) { return BASE[b]; }).join('・');
  }
  function sit(s) { return s.outs + 'アウト・' + runnersText(s.runners) + (s.count ? '・' + s.count[0] + 'ボール' + s.count[1] + 'ストライク' : ''); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function termLinks(ids) {
    return ids.map(function (id) { return '<a href="/BaseballDecode/#' + id + '">BaseballDecode「' + esc(D.terms[id] || id) + '」</a>'; }).join('、');
  }

  /* ---------- 記録（答えたポジションと、最後に選んだ答えだけ） ---------- */
  var KEY = 'playread-answers', store = null, answers = {}, locked = false, notice = '';
  function valid(v) { return plain(v) && (v.v === 1 || v.v === 2) && plain(v.answers); }
  function msg(kind) { return root.DTStorage ? root.DTStorage.message(kind, 'ja') : '記録を保存できません。練習はそのまま続けられます。'; }
  function load() {
    try { store = root.DTStorage ? root.DTStorage.scope('playread-') : null; } catch (e) { store = null; }
    if (!store) { notice = msg('unavailable'); return; }
    var r = store.read(KEY, { validate: valid });
    if (r.ok) { answers = upgrade(r.value, D.scenes); return; }
    if (r.reason === 'broken') { locked = true; notice = msg('broken'); }
    if (r.reason === 'unavailable') notice = msg('unavailable');
  }
  function save(sceneId, pos, choiceId) {
    var k = sceneId + '/' + pos;
    if (locked || !store) { answers[k] = choiceId; return; }
    // ほかのタブの記録を消さないように、書く前に読み直す
    var r = store.read(KEY, { validate: valid });
    if (r.ok) answers = upgrade(r.value, D.scenes);
    answers[k] = choiceId;
    var w = store.write(KEY, { v: 2, answers: answers });
    notice = (w === true || (w && w.ok)) ? '' : msg('saveFailed');
  }
  function clearAll() {
    var w = store && store.remove(KEY);
    if (w === true || (w && w.ok)) { answers = {}; locked = false; notice = '記録を消しました。'; }
    else notice = msg('removeFailed');
  }

  /* ---------- 図 ---------- */
  var PT = {
    H: [150, 236], B1: [214, 172], B2: [150, 108], B3: [86, 172], M: [150, 172],
    P: [150, 172], C: [150, 256], '1B': [206, 152], '2B': [184, 118], SS: [116, 118], '3B': [94, 152], LF: [72, 62], CF: [150, 38], RF: [228, 62],
    R1: [214, 172], R2: [150, 108], R3: [86, 172], BR: [150, 236],
    bk1: [244, 206], bk2: [150, 82], bkL: [52, 40], bkH: [150, 276], bkM: [150, 196], cut3: [110, 130], line1: [262, 222], line3: [40, 222], bs: [150, 284],
    f3: [90, 164], SSi: [130, 142], '2Bi': [170, 142], '1Bi': [194, 172], '3Bi': [106, 172], bn1: [180, 204], cF: [158, 222],
    h1: [210, 166], lead1: [198, 158], LS: [84, 96], rd: [108, 196], rdH: [126, 212], g2B: [174, 124], gSS: [126, 124]
  };
  // 判断の表の型 → 図の位置
  var SHAPE = {
    inf: { base: {}, mid: { '1B': [198, 162], '2B': [178, 130], SS: [122, 130], '3B': [102, 162] }, 'in': { '1B': [194, 172], '2B': [170, 142], SS: [130, 142], '3B': [106, 172] }, gdp: { '2B': [174, 124], SS: [126, 124] } },
    of: { base: {}, shallow: { LF: [75, 70], CF: [150, 47], RF: [225, 70] }, 'in': { LF: [80, 82], CF: [150, 60], RF: [220, 82] } }
  };
  var FIELDERS = ['P', 'C', '1B', '2B', 'SS', '3B', 'LF', 'CF', 'RF'];
  var LABEL = { P: '投', C: '捕', '1B': '一', '2B': '二', SS: '遊', '3B': '三', LF: '左', CF: '中', RF: '右' };
  function at(s, p) { var a = s.at && s.at[p]; return a ? PT[a] : PT[p]; }
  function roleOf(s, p) { return s.who[p] ? p : (s.who.MI && (p === '2B' || p === 'SS') ? 'MI' : null); }
  function arrow(a, b, cls) {
    return '<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '" class="' + cls + '" marker-end="url(#pr-ar)"/>';
  }
  // opt.all＝主な人の動きの矢印、opt.pre＝打つ前の立ち位置（{人: [x, y]}）、opt.me＝選んだ人
  function field(s, opt) {
    opt = opt || {};
    var g = '<path class="grass" d="M150 296 L8 150 A200 200 0 0 1 292 150 Z"/><path class="dirt" d="M150 236 L214 172 L150 108 L86 172 Z"/>';
    ['B1', 'B2', 'B3'].forEach(function (b) { g += '<rect class="base" x="' + (PT[b][0] - 6) + '" y="' + (PT[b][1] - 6) + '" width="12" height="12" transform="rotate(45 ' + PT[b].join(' ') + ')"/>'; });
    g += '<path class="base" d="M144 232 h12 v6 l-6 6 l-6 -6z"/>';
    if (s.ball && !opt.pre) g += '<line class="l-ball" x1="' + PT[s.ball[0]][0] + '" y1="' + PT[s.ball[0]][1] + '" x2="' + PT[s.ball[1]][0] + '" y2="' + PT[s.ball[1]][1] + '"/>';
    if (opt.all) {
      Object.keys(s.who).forEach(function (r) {
        var w = s.who[r]; if (!w.to) return;
        var from = r === 'MI' ? ['2B', 'SS'] : [r];
        from.forEach(function (p) { g += arrow(at(s, p), PT[w.to], 'l-move'); });
      });
    }
    FIELDERS.forEach(function (p) {
      var role = roleOf(s, p), me = opt.me && role === opt.me, base = at(s, p), moved = opt.pre && opt.pre[p], q = moved || base;
      if (moved) g += '<circle class="spot" cx="' + base[0] + '" cy="' + base[1] + '" r="9"/><line class="shift" x1="' + base[0] + '" y1="' + base[1] + '" x2="' + q[0] + '" y2="' + q[1] + '"/>';
      g += '<circle class="man' + (me ? ' me' : moved ? ' moved' : '') + '" cx="' + q[0] + '" cy="' + q[1] + '" r="' + (me ? 11 : 9) + '"/>';
      g += '<text class="' + (me ? 'me' : '') + '" x="' + q[0] + '" y="' + (q[1] + 4) + '" text-anchor="middle">' + LABEL[p] + '</text>';
    });
    s.runners.forEach(function (b) {
      var r = 'R' + b.charAt(1), q = at(s, r), me = opt.me === r;
      g += '<circle class="runner' + (me ? ' me' : '') + '" cx="' + q[0] + '" cy="' + q[1] + '" r="' + (me ? 9 : 7) + '"/>';
    });
    if (s.who.BR) g += '<circle class="runner' + (opt.me === 'BR' ? ' me' : '') + '" cx="' + PT.BR[0] + '" cy="' + PT.BR[1] + '" r="7"/>';
    var label = sit(s) + 'の図' + (opt.pre ? '（打つ前の立ち位置）' : opt.all ? '（主な人の動き）' : '');
    return '<svg class="fig" viewBox="0 0 300 300" role="img" aria-label="' + esc(label) + '"><defs><marker id="pr-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path class="a-move" d="M0 0L10 5L0 10z"/></marker></defs>' + g + '</svg>' +
      '<p class="key"><span><i class="k-runner"></i>ランナー</span>' + (opt.pre ? '<span><i class="k-spot"></i>点線の丸：定位置</span><span><i class="k-moved"></i>色の丸：動かす人</span>' : (s.ball ? '<span><i class="k-ball"></i>打球・送球</span>' : '')) + (opt.all ? '<span><i class="k-move"></i>主な人の動き</span>' : '') + '</p>';
  }
  // ストライクゾーン。ピッチャーから見た図。左が右バッターの外側
  function zone(aim) {
    var X = { e: 80, l: 100, m: 140, r: 180 }, Y = { h: 40, m: 88, l: 136 }, h = '', names = [];
    var NM = { h: '高め', m: '真ん中の高さ', l: '低め' }, CO = { e: '外側の端', l: '外側', m: '真ん中', r: '内側' };
    Object.keys(Y).forEach(function (y) { ['l', 'm', 'r'].forEach(function (x) { h += '<rect class="cell" x="' + X[x] + '" y="' + Y[y] + '" width="40" height="48"/>'; }); });
    (aim || []).forEach(function (a) { h += '<circle class="aim" cx="' + (X[a[1]] + 20) + '" cy="' + (Y[a[0]] + 24) + '" r="11"/>'; names.push(NM[a[0]] + 'の' + CO[a[1]]); });
    return '<svg class="fig zone" viewBox="0 0 320 210" role="img" aria-label="ピッチャーから見たストライクゾーン。' + (names.length ? 'ねらう所：' + names.join('、') : 'バッターは右打ち') + '">' + h +
      '<text x="160" y="203" text-anchor="middle">ピッチャーから見た図（右バッター）</text><text x="92" y="92" text-anchor="end">外側</text><text x="228" y="92">内側</text></svg>' +
      (names.length ? '<p class="key">● ねらう所</p>' : '');
  }

  /* ---------- 画面 ---------- */
  var main = document.getElementById('app');
  var about = document.getElementById('about');   // 紹介の文。検索エンジンにも読まれるよう index.html に直接書く
  var st = { pos: null, pick: null, order: {}, outs: 0, late: false };
  function find(id) { return sceneOf(D.scenes, id); }
  function noticeHtml() { return '<p class="msg" id="notice" role="status"' + (notice ? '' : ' hidden') + '>' + esc(notice) + '</p>'; }
  function show(html, focus, isHome) {
    main.innerHTML = html;
    if (about) about.hidden = !isHome;   // 場面を開いている間は出さない
    if (focus) { var t = main.querySelector('[data-focus]'); root.scrollTo(0, 0); if (t) { t.tabIndex = -1; t.focus({ preventScroll: true }); } }
  }
  function modeBar(coach) {
    return '<nav class="mode" aria-label="使い方"><a href="#"' + (coach ? '' : ' aria-current="page"') + '>選手：自分で答える</a><a href="#coach"' + (coach ? ' aria-current="page"' : '') + '>指導者：調べる・振り返る</a></nav>';
  }
  function done(s) { return Object.keys(s.who).filter(function (p) { return answers[s.id + '/' + p]; }).length; }
  function sources(s) {
    var h = '';
    if (s.rule) h += '<h3>ルールでは</h3><p>' + esc(s.rule) + '</p>';
    if (s.sources.length) h += '<ul class="src">' + s.sources.map(function (r) {
      return '<li><b>' + esc(r.type) + '</b>：<a href="' + esc(r.url) + '" target="_blank" rel="noopener">' + esc(r.name) + '</a><br><span class="muted">' + esc(r.use) + '</span></li>';
    }).join('') + '</ul>';
    h += '<p class="muted">確認した日：' + D.checked + '。答えは、よく教えられる形の一例です。チームの決まりがちがうときは、チームの決まりを優先してください。' + (s.rule ? '日本の大会では、公認野球規則と大会のルールにしたがってください。' : '') + '</p>';
    return '<details><summary>根拠とルール</summary><div>' + h + '</div></details>';
  }
  function scoreLinks(s) {
    return s.tsb && s.tsb.length ? '<p class="links">スコアにどう書く？：' + s.tsb.map(function (id) { return '<a href="/TapScorebook/#' + id + '">TapScorebook「' + esc(D.tsb[id] || id) + '」</a>'; }).join('、') + '</p>' : '';
  }
  function practice(s) {
    var h = scoreLinks(s) + (s.terms.length ? '<p class="links">練習するなら：' + termLinks(s.terms) + '（カードの「練習メニューに入れる」から CoachSync へ）</p>' : '');
    if (s.cat === 'pit') h += '<p class="msg">肩やひじに痛み・違和感がある選手は、投げさせないでください。球数が上限に近いときも、無理に投げさせません。</p><p class="links"><a href="/PitchCount/">投球数を記録する（PitchCount）</a></p>';
    return h;
  }

  function home(focus) {
    var total = 0, n = 0, h = noticeHtml() + '<h1 data-focus>打球の前に、どう動く？</h1>' + modeBar(false);
    h += '<p>ボールが来なくても、野球では全員に仕事があります。場面とポジションを選んで、自分ならどう動くかを答えてください。</p>';
    D.categories.forEach(function (c) {
      h += '<h2>' + c.name + '<span class="muted">　' + c.lead + '</span></h2><ul class="list">';
      D.scenes.forEach(function (s) {
        if (s.cat !== c.id) return;
        var k = Object.keys(s.who).length, d = done(s); total += k; n += d;
        h += '<li><a class="scene" href="#' + s.id + '"><span><b>' + esc(s.title) + '</b><small>' + esc(sit(s)) + '</small><small>答えられる人：' + s.order.map(function (p) { return NAME[p]; }).join('・') + '</small>' +
          (d ? '<small class="done">✓ 答えた人：' + d + ' / ' + k + '</small>' : '') + '</span></a></li>';
      });
      h += '</ul>';
    });
    h += '<p class="muted">答えたポジション：' + n + ' / ' + total + '</p>';
    if (n || locked) h += '<div id="erase"><button type="button" class="btn small" data-act="erase">' + (locked ? '読めない記録を消す…' : '記録を消す…') + '</button></div>';
    h += '<div class="card"><h2>このアプリの見方</h2><p>答えは、よく教えられる形の一例です。点差・回・バッターの力で変わることがあります。監督・コーチの考えとちがうときは、チームの決まりを優先してください。</p></div>';
    show(h, focus, true);
  }

  function coachHome(focus) {
    var h = noticeHtml() + '<h1 data-focus>起きたことで探す</h1>' + modeBar(true);
    h += '<p>練習の前の確認や、試合のあとの振り返りに使います。起きたことから場面を選ぶと、「打つ前の立ち位置」と「打ったあとの主な人の動き」を見られます。</p>';
    D.events.forEach(function (ev) {
      var list = D.scenes.filter(function (s) { return s.events.indexOf(ev.id) >= 0; });
      h += '<h2>' + esc(ev.name) + '</h2>';
      h += list.length ? '<ul class="list">' + list.map(function (s) {
        return '<li><a class="scene" href="#coach/' + s.id + '"><span><b>' + esc(s.title) + '</b><small>' + esc(sit(s)) + '</small></span></a></li>';
      }).join('') + '</ul>' : '<p class="muted">まだ場面がありません。</p>';
    });
    show(h, focus, true);
  }

  function seg(label, key, opts) {
    return '<div class="cond"><span id="cond-' + key + '">' + label + '</span><div class="seg" role="group" aria-labelledby="cond-' + key + '">' + opts.map(function (o) {
      return '<button type="button" data-' + key + '="' + o[0] + '" aria-pressed="' + (String(st[key]) === String(o[0])) + '">' + o[1] + '</button>';
    }).join('') + '</div></div>';
  }
  function preHtml(s) {
    if (s.pre === false) return '<p>' + esc(s.preNote) + '</p><p class="links">くわしく：' + termLinks(s.preTerms || []) + '</p>';
    var t = root.BD_POSITIONING;
    if (!t) return '<p class="msg">立ち位置の表を読みこめませんでした。通信の状態を確かめて、開き直してください。</p>';
    var row = preRow(s.runners, st.outs, st.late);
    var h = '<p class="muted">' + esc(runnersText(s.runners)) + 'のとき。アウトの数と試合の状況を選ぶと、図と理由が変わります。</p>' +
      seg('アウト', 'outs', [[0, '0アウト'], [1, '1アウト'], [2, '2アウト']]) + seg('試合', 'late', [[false, '序盤・点差あり'], [true, '終盤で同点・1点差']]);
    if (!row) return h + '<p class="msg">この条件の立ち位置は、まだ表にありません。</p>';
    var pre = {};
    [SHAPE.inf[row.inf], SHAPE.of[row.of]].forEach(function (m) { Object.keys(m).forEach(function (p) { pre[p] = m[p]; }); });
    return h + '<p class="q" id="pre-name">→ ' + esc(row.name) + '</p>' + field(s, { pre: pre }) +
      '<ul>' + row.why.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('') + '</ul>' +
      '<p class="links">くわしく：' + termLinks(row.terms) + '</p><p class="muted">BaseballDecode の判断の表（' + row.id.toUpperCase() + '）から出しています。</p>';
  }
  function coachScene(s, focus) {
    var h = noticeHtml() + '<p><a class="btn small" href="#coach">← 起きたことの一覧</a></p><h1 data-focus>' + esc(s.title) + '</h1><p class="sit"><span class="tag">' + esc(sit(s)) + '</span></p>';
    h += '<h2>① 打つ前の立ち位置</h2><div id="pre">' + preHtml(s) + '</div>';
    h += '<h2>② 打ったあと（' + s.outs + 'アウトの例）</h2><p class="story">' + esc(s.story) + '</p>' + field(s, { all: true });
    if (s.who.P && s.who.P.zone) h += zone(s.who.P.zone);
    h += '<div class="card"><h3>主な人の動き</h3><ol class="all">' + s.order.map(function (p) {
      var w = s.who[p]; return '<li><b>' + NAME[p] + '</b>：' + esc(label(w, w.answer)) + '<br><span class="muted">' + esc(w.pt) + '</span></li>';
    }).join('') + '</ol></div>';
    h += practice(s) + '<a class="btn" href="#' + s.id + '">選手として答える</a>' + sources(s);
    show(h, focus);
  }
  function refreshPre(s) {
    var box = document.getElementById('pre'), key = document.activeElement && document.activeElement.dataset;
    box.innerHTML = preHtml(s);
    // 押したボタンにフォーカスをもどす
    var k = key && (key.outs != null ? 'outs' : key.late != null ? 'late' : null);
    if (k) { var b = box.querySelector('[data-' + k + '="' + st[k] + '"]'); if (b) b.focus(); }
  }

  function label(w, id) { return w.choices.filter(function (c) { return c[0] === id; })[0][1]; }
  function order(s, p) {
    var k = s.id + '/' + p;
    if (!st.order[k]) {
      var a = st.order[k] = w(s, p).choices.map(function (c) { return c[0]; });
      for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    }
    return st.order[k];
  }
  function w(s, p) { return s.who[p]; }
  function playerScene(s, focus) {
    var h = noticeHtml() + '<p><a class="btn small" href="#">← 場面の一覧</a></p><h1 data-focus>' + esc(s.title) + '</h1><p class="sit"><span class="tag">' + esc(sit(s)) + '</span></p>';
    h += '<p class="story">' + esc(s.story) + '</p>' + field(s, { all: st.pick != null, me: st.pos });
    h += '<h2 id="who-h">あなたは？</h2><div class="pos" role="group" aria-labelledby="who-h">' + s.order.map(function (p) {
      var prev = answers[s.id + '/' + p];
      return '<button type="button" data-pos="' + p + '" aria-pressed="' + (st.pos === p) + '">' + NAME[p] + (prev ? '<small>' + (prev === s.who[p].answer ? '✓' : '△') + '</small>' : '') + '</button>';
    }).join('') + '</div>';
    if (st.pos) {
      var me = w(s, st.pos);
      if (s.cat === 'pit' && st.pos === 'P') h += zone(st.pick != null ? me.zone : null);
      h += '<h2 id="ask">' + NAME[st.pos] + 'のあなたは、どうする？</h2><div class="ch">' + order(s, st.pos).map(function (id) {
        var cls = st.pick == null ? '' : (id === me.answer ? ' ok' : id === st.pick ? ' bad' : '');
        return '<button type="button" class="btn choice' + cls + '" data-choice="' + id + '"' + (st.pick != null ? ' disabled' : '') + '>' + esc(label(me, id)) + '</button>';
      }).join('') + '</div>';
      if (st.pick != null) {
        var ok = st.pick === me.answer;
        h += '<div class="ans' + (ok ? '' : ' no') + '" role="status"><h3 id="verdict" tabindex="-1">' + (ok ? '正解！' : 'おしい。正しくは「' + esc(label(me, me.answer)) + '」') + '</h3>' +
          '<p class="pt">' + esc(me.pt) + '</p><p><b>よくある失敗：</b>' + esc(me.ng) + '</p></div>';
        h += '<div class="card"><h3>主な人の動き（図の緑の矢印）</h3><ol class="all">' + s.order.map(function (p) {
          return '<li' + (p === st.pos ? ' class="mine"' : '') + '><b>' + NAME[p] + '</b>：' + esc(label(s.who[p], s.who[p].answer)) + '</li>';
        }).join('') + '</ol></div>';
        if (s.order.length > 1) h += '<button type="button" class="btn primary" data-act="next-pos">ほかのポジションでも答える</button>';
        h += '<button type="button" class="btn" data-act="again">同じポジションで、もう一度</button>';
        var next = D.scenes[(D.scenes.indexOf(s) + 1) % D.scenes.length];
        h += '<a class="btn" href="#' + next.id + '">次の場面へ：' + esc(next.title) + '</a>' + practice(s) + '<p class="links"><a href="#coach/' + s.id + '">指導者の画面で、打つ前の立ち位置を見る</a></p>';
      }
    }
    h += sources(s);
    show(h, focus);
  }

  function route(focus) {
    var hash = location.hash.slice(1), coach = hash.indexOf('coach') === 0, s = find(coach ? hash.slice(6) : hash);
    st.pos = null; st.pick = null;
    if (s) { st.outs = s.outs; st.late = !!s.late; }
    if (coach) { if (s) coachScene(s, focus); else coachHome(focus); }
    else if (s) playerScene(s, focus); else home(focus);
  }
  main.addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return;
    var hash = location.hash.slice(1), coach = hash.indexOf('coach') === 0, s = find(coach ? hash.slice(6) : hash);
    if (s && coach && b.dataset.outs != null) { st.outs = +b.dataset.outs; refreshPre(s); return; }
    if (s && coach && b.dataset.late != null) { st.late = b.dataset.late === 'true'; refreshPre(s); return; }
    if (s && b.dataset.pos) { st.pos = b.dataset.pos; st.pick = null; playerScene(s); var a = document.getElementById('ask'); if (a) a.scrollIntoView({ block: 'nearest' }); main.querySelector('[data-choice]').focus(); return; }
    if (s && b.dataset.choice) { st.pick = b.dataset.choice; save(s.id, st.pos, st.pick); playerScene(s); var v = document.getElementById('verdict'); v.focus(); return; }
    if (s && b.dataset.act === 'again') { delete st.order[s.id + '/' + st.pos]; st.pick = null; playerScene(s); main.querySelector('[data-choice]').focus(); return; }
    if (s && b.dataset.act === 'next-pos') { var i = s.order.indexOf(st.pos); st.pos = s.order[(i + 1) % s.order.length]; st.pick = null; playerScene(s); main.querySelector('[data-choice]').focus(); return; }
    if (b.dataset.act === 'erase') {
      document.getElementById('erase').innerHTML = '<p class="msg">この端末にある、PlayReadの記録を消します。元にはもどせません。</p><button type="button" class="btn small" data-act="erase-yes">消す</button> <button type="button" class="btn small" data-act="erase-no">やめる</button>';
      main.querySelector('[data-act="erase-no"]').focus();
    }
    if (b.dataset.act === 'erase-yes') { clearAll(); home(true); }
    if (b.dataset.act === 'erase-no') { home(false); var e = main.querySelector('[data-act="erase"]'); if (e) e.focus(); }
  });
  root.addEventListener('hashchange', function () { route(true); });
  load();
  route(false);
})(typeof window !== 'undefined' ? window : globalThis);

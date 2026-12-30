/* PlayRead：場面を選ぶ → 1つ選ぶ → 結果と理由を見る。通信はしない。
   場面の内容は data/scenes.js、数字の計算はここの PR_CALC（tools/check/playread.test.js でも使う） */
(function (root) {
  'use strict';
  var D = root.PR_DATA;

  /* ---------- 得点の目安の計算 ---------- */
  function expect(outs, bases) { return outs >= 3 ? 0 : D.runs[bases.slice().sort().join('')][outs]; }
  // 起こること1つの目安＝入った点＋そのあとに入りそうな点。形が決まらないときは null
  function endValue(end) {
    if (end.after === 'over') return end.runs || 0;
    if (!end.after) return null;
    return end.after.runs + expect(end.after.outs, end.after.bases);
  }
  function choice(scene, id) { return scene.choices.filter(function (c) { return c.id === id; })[0]; }
  // 10回のうち何回より多く成功すれば、安全なほうより得か（0〜1）
  function border(scene) {
    if (!scene.even) return null;
    var go = choice(scene, scene.even.go).ends;
    var stay = endValue(choice(scene, scene.even.stay).ends[0]), ok = endValue(go[0]), ng = endValue(go[1]);
    return (stay - ng) / (ok - ng);
  }
  root.PR_CALC = { expect: expect, endValue: endValue, border: border };
  if (typeof document === 'undefined') return;

  /* ---------- 言葉 ---------- */
  var RATE = { best: 'おすすめ', ok: 'これもあり', risk: '危険が大きい', illegal: 'ルール上できない' };
  var KIND = { clear: 'はっきり決まる場面', depends: '場面で変わる場面' };
  var BASE = { 1: '一塁', 2: '二塁', 3: '三塁' };
  function basesText(b) {
    if (!b.length) return '走者なし';
    if (b.length === 3) return '満塁';
    return b.map(function (n) { return BASE[n].replace(b.length > 1 ? '塁' : '', ''); }).join('・') + (b.length > 1 ? '塁' : '');
  }
  function shape(s) { return s.outs + 'アウト ' + basesText(s.bases); }
  function pt(n) { return n.toFixed(2) + '点'; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- 記録（答えた場面と、最後に選んだ答えだけ） ---------- */
  var KEY = 'playread-answers', store = null, answers = {}, locked = false, notice = '';
  function plain(v) { return v && typeof v === 'object' && !Array.isArray(v); }
  function msg(kind) { return root.DTStorage ? root.DTStorage.message(kind, 'ja') : '記録を保存できません。練習はそのまま続けられます。'; }
  function load() {
    try { store = root.DTStorage ? root.DTStorage.scope('playread-') : null; } catch (e) { store = null; }
    if (!store) { notice = msg('unavailable'); return; }
    var r = store.read(KEY, { validate: function (v) { return plain(v) && v.v === 1 && plain(v.answers); } });
    if (r.ok) { answers = r.value.answers; return; }
    if (r.reason === 'broken') { locked = true; notice = msg('broken'); }
    if (r.reason === 'unavailable') notice = msg('unavailable');
  }
  function save(id, choiceId) {
    if (locked || !store) { answers[id] = choiceId; return; }
    // ほかのタブの記録を消さないように、書く前に読み直す
    var r = store.read(KEY, { validate: function (v) { return plain(v) && v.v === 1 && plain(v.answers); } });
    if (r.ok) answers = r.value.answers;
    answers[id] = choiceId;
    var w = store.write(KEY, { v: 1, answers: answers });
    notice = (w === true || (w && w.ok)) ? '' : msg('saveFailed');
  }
  function clearAll() {
    var w = store && store.remove(KEY);
    if (w === true || (w && w.ok)) { answers = {}; locked = false; notice = '記録を消しました。'; }
    else notice = msg('removeFailed');
  }

  /* ---------- 図 ---------- */
  var PT = {
    H: [160, 262], '1': [236, 186], '2': [160, 110], '3': [84, 186], '12': [200, 146],
    P: [160, 190], S: [112, 126], '3F': [84, 164], SF: [128, 158], CF: [160, 34], LS: [84, 84],
    '1F': [214, 184], '2F': [192, 158], '3I': [106, 184]
  };
  var MEN = { P: [160, 190], C: [160, 286], '1': [240, 156], '2': [206, 126], '3': [74, 152], S: [112, 126], L: [50, 62], CF: [160, 34], R: [270, 62] };
  function line(l, moving) {
    if (l[0] === 'mark') return '<circle class="mark' + (moving ? ' move' : '') + '" cx="' + PT[l[1]][0] + '" cy="' + PT[l[1]][1] + '" r="15"/>';
    var a = PT[l[1]], b = PT[l[2]], dx = b[0] - a[0], dy = b[1] - a[1], n = Math.sqrt(dx * dx + dy * dy), ux = dx / n, uy = dy / n;
    // 送球と走者の線が重ならないように、少し横にずらす
    var o = l[0] === 'run' ? 7 : l[0] === 'throw' ? -5 : 0, ox = -uy * o, oy = ux * o;
    var x1 = a[0] + ux * 12 + ox, y1 = a[1] + uy * 12 + oy, x2 = b[0] - ux * 20 + ox, y2 = b[1] - uy * 20 + oy;
    var tip = [x2 + ux * 9, y2 + uy * 9], p = [tip, [x2 - uy * 6, y2 + ux * 6], [x2 + uy * 6, y2 - ux * 6]];
    return '<g' + (moving ? ' class="move"' : '') + '><path class="l-' + l[0] + '" d="M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + 'L' + x2.toFixed(1) + ' ' + y2.toFixed(1) + '"/><path class="a-' + l[0] + '" d="M' +
      p.map(function (q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join('L') + 'Z"/></g>';
  }
  function field(s, bases, lines, label, moving) {
    var h = '<svg class="fig" viewBox="0 0 320 306" role="img" aria-label="' + esc(label) + '"><path class="grass" d="M160 280L18 138A190 190 0 0 1 302 138Z"/><path class="dirt" d="M160 262L236 186L160 110L84 186Z"/>';
    ['1', '2', '3'].forEach(function (b) { h += '<rect class="base" x="' + (PT[b][0] - 7) + '" y="' + (PT[b][1] - 7) + '" width="14" height="14" transform="rotate(45 ' + PT[b].join(' ') + ')"/>'; });
    h += '<path class="base" d="M152 255H168V262L160 270L152 262Z"/>';
    lines.forEach(function (l) { h += line(l, moving); });
    var you = null;
    Object.keys(MEN).forEach(function (m) {
      var p = s.move && s.move[m] ? PT[s.move[m]] : MEN[m];
      if (s.you === m) you = p;
      h += '<circle class="man" cx="' + p[0] + '" cy="' + p[1] + '" r="7"/>';
    });
    bases.forEach(function (b) { h += '<circle class="runner" cx="' + PT[b][0] + '" cy="' + PT[b][1] + '" r="9"/>'; });
    if (!moving) {
      if (s.you.charAt(0) === 'r') you = PT[s.you.charAt(1)];
      var left = you[0] < 150;
      h += '<circle class="you" cx="' + you[0] + '" cy="' + you[1] + '" r="13"/><text x="' + (you[0] + (left ? -17 : 17)) + '" y="' + (you[1] + 4) + '" text-anchor="' + (left ? 'end' : 'start') + '">あなた</text>';
    }
    return h + '</svg>' + key(lines);
  }
  function key(lines) {
    var t = { ball: '打球', run: '走者', 'throw': '送球' }, h = '<p class="key"><span><svg width="16" height="16" class="fig" style="display:inline;width:16px" aria-hidden="true"><circle class="man" cx="8" cy="8" r="6"/></svg>守る人</span><span><svg width="16" height="16" class="fig" style="display:inline;width:16px" aria-hidden="true"><circle class="runner" cx="8" cy="8" r="7"/></svg>走者</span>';
    ['ball', 'run', 'throw'].forEach(function (k) {
      if (lines.some(function (l) { return l[0] === k; })) h += '<span><svg width="28" height="10" class="fig" style="display:inline;width:28px" aria-hidden="true"><path class="l-' + k + '" d="M2 5H26"/></svg>' + t[k] + (k === 'run' ? 'の動き' : '') + '</span>';
    });
    if (lines.some(function (l) { return l[0] === 'mark'; })) h += '<span><svg width="18" height="18" class="fig" style="display:inline;width:18px" aria-hidden="true"><circle class="mark" cx="9" cy="9" r="7"/></svg>踏んだ塁</span>';
    return h + '</p>';
  }
  // ストライクゾーン。投手から見た図。左が右打者の外側
  function zone(aim) {
    var X = { e: 80, l: 100, m: 140, r: 180 }, Y = { h: 40, m: 88, l: 136 }, h = '', names = [];
    var NAME = { h: '高め', m: '真ん中の高さ', l: '低め' }, C = { e: '外側の端', l: '外側', m: '真ん中', r: '内側' };
    Object.keys(Y).forEach(function (y) { ['l', 'm', 'r'].forEach(function (x) { h += '<rect class="cell" x="' + X[x] + '" y="' + Y[y] + '" width="40" height="48"/>'; }); });
    (aim || []).forEach(function (a) {
      if (a.indexOf('out') === 0) {
        var p = a === 'outh' ? [160, 20] : [a === 'out' ? 44 : 78, a === 'out' ? 112 : 150];
        h += '<circle class="aim-out" cx="' + p[0] + '" cy="' + p[1] + '" r="10"/>';
        names.push(a === 'outh' ? '高めのボール球' : '外側のボール球');
      } else { h += '<circle class="aim" cx="' + (X[a[1]] + 20) + '" cy="' + (Y[a[0]] + 24) + '" r="11"/>'; names.push(NAME[a[0]] + 'の' + C[a[1]]); }
    });
    return '<svg class="fig" viewBox="0 0 320 210" role="img" aria-label="投手から見たストライクゾーン。' + (names.length ? 'ねらい：' + names.join('、') : '打者は右打ち') + '">' + h +
      '<text x="160" y="203" text-anchor="middle">投手から見た図（右打者）</text><text x="92" y="92" text-anchor="end">外側</text><text x="228" y="92">内側</text><text x="262" y="116">打者</text></svg>' +
      (names.length ? '<p class="key">● ストライクをねらう所　○ ボール球をねらう所</p>' : '');
  }
  function diamond(bases) {
    function r(n, x, y) { return '<rect' + (bases.indexOf(n) >= 0 ? ' class="on"' : '') + ' x="' + (x - 6) + '" y="' + (y - 6) + '" width="12" height="12" transform="rotate(45 ' + x + ' ' + y + ')"/>'; }
    return '<svg class="dia" width="44" height="34" viewBox="0 0 44 34" aria-hidden="true">' + r(2, 22, 10) + r(3, 10, 22) + r(1, 34, 22) + '</svg>';
  }

  /* ---------- 画面 ---------- */
  var main = document.getElementById('app');
  function find(id) { return D.scenes.filter(function (s) { return s.id === id; })[0]; }
  function cat(id) { return D.categories.filter(function (c) { return c.id === id; })[0]; }
  function noticeHtml() { return '<p class="msg" id="notice" role="status"' + (notice ? '' : ' hidden') + '>' + esc(notice) + '</p>'; }
  var about = document.getElementById('about');   // 紹介の文。検索エンジンにも読まれるよう index.html に直接書く
  function show(html, focus, isHome) {
    main.innerHTML = html;
    if (about) about.hidden = !isHome;   // 場面を選んでいる間は出さない
    if (focus) { var t = main.querySelector('[data-focus]'); root.scrollTo(0, 0); if (t) { t.tabIndex = -1; t.focus({ preventScroll: true }); } }
  }

  function home(focus) {
    var n = D.scenes.filter(function (s) { return choice(s, answers[s.id]); }).length, h = noticeHtml();
    h += '<h1 data-focus>この場面、どうする？</h1><p>場面を1つ選んで、自分ならどうするかを決めます。選んだあとに、起こることと理由が見られます。</p>';
    D.categories.forEach(function (c) {
      h += '<h2>' + c.name + '<span class="muted">　' + c.lead + '</span></h2><ul class="list">';
      D.scenes.forEach(function (s) {
        if (s.cat !== c.id) return;
        var a = choice(s, answers[s.id]);
        h += '<li><a class="scene" href="#' + s.id + '">' + diamond(s.start.bases) + '<span><b>' + esc(s.title) + '</b><small>' + shape(s.start) + (s.start.count ? '　' + count(s) : '') + '</small>' +
          (a ? '<small class="done">✓ 前に選んだ答え：' + esc(a.label) + '</small>' : '') + '</span></a></li>';
      });
      h += '</ul>';
    });
    h += '<p class="muted">答えた場面：' + n + ' / ' + D.scenes.length + '</p>';
    if (n || locked) h += '<div id="erase"><button type="button" class="btn small" data-act="erase">' + (locked ? '読めない記録を消す…' : '記録を消す…') + '</button></div>';
    h += '<div class="card"><h2>このアプリの見方</h2><p>野球の判断は、点差や選手の力で変わります。ここで見せるのは、考え方の目安です。監督・コーチの考えとちがうときは、チームの決まりを優先してください。</p><p>「得点の目安」は、<b>大人のプロ野球</b>（アメリカの大リーグ）の平均から作られた数字です。少年野球や中学野球の点の入り方とはちがいます。大きさをくらべるために使ってください。</p></div>';
    show(h, focus, true);
  }
  function count(s) { return s.start.count[0] + 'ボール' + s.start.count[1] + 'ストライク'; }
  function head(s) {
    return noticeHtml() + '<p class="muted">' + cat(s.cat).name + '　<span class="tag">' + KIND[s.kind] + '</span></p>';
  }
  function stateBar(s) { return '<p class="state">' + diamond(s.start.bases) + '<span>' + shape(s.start) + (s.start.count ? '<br>' + count(s) : '') + '</span></p>'; }

  function question(s, focus) {
    var h = head(s) + '<h1 data-focus>' + esc(s.title) + '</h1>' + stateBar(s) + '<p>' + esc(s.text) + '</p>';
    h += s.cat === 'pit' ? zone() : field(s, s.start.bases, s.lines, shape(s.start) + 'の図。' + s.text);
    h += words(s) + '<h2>' + esc(s.ask) + '</h2>';
    s.choices.forEach(function (c) { h += '<button type="button" class="btn choice" data-choice="' + c.id + '">' + esc(c.label) + '</button>'; });
    h += '<a class="btn small" href="#">場面の一覧へ</a>';
    show(h, focus);
  }
  function words(s) {
    return '<details><summary>言葉の意味</summary><div><dl class="words">' + s.words.map(function (w) { return '<dt>' + esc(w[0]) + '</dt><dd>' + esc(w[1]) + '</dd>'; }).join('') + '</dl></div></details>';
  }
  function afterText(e) {
    if (e.after === 'over') return '3アウト。この回は終わり';
    return e.after ? (e.after.runs ? e.after.runs + '点入って、' : '') + shape(e.after) : '';
  }
  function useValue(s, e) { return s.use === 'none' ? null : endValue(e); }

  function result(s, c, focus) {
    var e = c.ends[0], v = useValue(s, e), before = expect(s.start.outs, s.start.bases), next = D.scenes[(D.scenes.indexOf(s) + 1) % D.scenes.length];
    var h = head(s) + '<h1 data-focus>選んだ答え：' + esc(c.label) + '</h1><p><span class="rate ' + c.rate + '">' + RATE[c.rate] + '</span></p>';
    h += '<div class="card"><h2>この場面の結果：' + esc(e.name) + '</h2>';
    h += s.cat === 'pit' ? zone(c.zone) : field(s, e.after && e.after.bases ? e.after.bases : [], e.lines, e.name + '。' + e.text, true);
    h += '<p>' + esc(e.text) + '</p>';
    if (e.after) h += '<p><b>終わったあと：</b>' + afterText(e) + '</p>';
    if (c.ends.length > 1) {
      h += '<h3>こうなることもあります</h3><ul class="ends">' + c.ends.slice(1).map(function (o) {
        var ov = useValue(s, o);
        return '<li><b>' + esc(o.name) + '</b><br>' + esc(o.text) + (o.after ? '<br><span class="muted">終わったあと：' + afterText(o) + (ov === null ? '' : '（得点の目安 ' + pt(ov) + '）') + '</span>' : '') + '</li>';
      }).join('') + '</ul>';
    }
    h += '</div><div class="card"><h2>この選び方を、3つに分けて見ると</h2><dl class="three"><dt>ルール</dt><dd>' + (c.legal ? 'できます。' : 'できません。') + '</dd><dt>作戦</dt><dd><b>よい点：</b>' + esc(c.good) + '<br><b>気をつける点：</b>' + esc(c.bad) + '</dd><dt>得点</dt><dd>';
    if (v === null) h += esc(s.use === 'full' ? '形が決まらないので、数字は出しません。' : s.why);
    else h += '<span class="num">' + pt(before) + ' → ' + pt(v) + '</span><br><span class="muted">この回に、これから入りそうな点の目安' + (e.after && e.after.runs || e.runs ? '（入った点もふくむ）' : '') + '。' + (s.cat === 'run' ? '攻撃側なので、大きいほど良い結果です。' : '守る側なので、小さいほど良い結果です。') + '</span>';
    h += '</dd></dl></div>';

    h += '<div class="card"><h2>なぜ？</h2><h3>ルールでは</h3><p>' + esc(s.rule) + '</p><h3>考え方</h3><p>' + esc(s.tactic) + '</p>';
    var b = border(s);
    if (b !== null) h += '<h3>どれくらい成功すれば得？</h3><p id="border">' + esc(s.even.text) + 'が、<b>10回のうち約' + Math.round(b * 10) + '回</b>（約' + Math.round(b * 100) + '%）より多ければ、「' + esc(choice(s, s.even.go).label) + '」のほうが得です。</p><p class="muted">下の表の目安から計算した境目です。あなたのチームの成功率ではありません。</p>';
    if (s.why && !(v === null && s.use !== 'full')) h += '<p class="muted">' + esc(s.why) + '</p>';
    h += '</div>';

    h += '<div class="card"><h2>ほかの選び方とくらべる</h2><table class="cmp"><caption>' + (s.use === 'none' ? '評価' : '評価と、この場面の結果の得点の目安') + '</caption><tbody>' + s.choices.map(function (o) {
      var ov = useValue(s, o.ends[0]);
      return '<tr><th scope="row">' + (o === c ? '<b>' + esc(o.label) + '</b>（選んだ答え）' : esc(o.label)) + '<small>' + esc(o.ends[0].name) + '</small></th><td>' + RATE[o.rate] + (s.use === 'none' ? '' : '<small>' + (ov === null ? '数字なし' : pt(ov)) + '</small>') + '</td></tr>';
    }).join('') + '</tbody></table></div>';

    h += words(s) + '<details><summary>根拠にした資料</summary><div><ul class="src">' + s.sources.map(function (r) {
      return '<li><b>' + r.type + '</b>：<a href="' + esc(r.url) + '" target="_blank" rel="noopener">' + esc(r.name) + '</a><br><span class="muted">' + esc(r.use) + '</span></li>';
    }).join('') + '</ul><p class="muted">確認した日：' + D.checked + '。野球規則は、アメリカの公式規則（英語、2019年版）で条文を確かめました。日本の大会では、公認野球規則と大会のルールにしたがってください。</p></div></details>';
    if (s.use !== 'none') h += '<p class="muted">得点の目安は、大人のプロ野球（アメリカの大リーグ）の平均から作られた数字です。少年野球とは、点の入り方がちがいます。</p>';
    h += '<button type="button" class="btn primary" data-act="again">同じ場面で、もう一度選ぶ</button><a class="btn" href="#' + next.id + '">次の場面へ：' + esc(next.title) + '</a><a class="btn" href="#">場面の一覧へ</a>';
    show(h, focus);
  }

  function route(focus) {
    var s = find(location.hash.slice(1));
    if (s) question(s, focus); else home(focus);
  }
  main.addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return;
    var s = find(location.hash.slice(1));
    if (b.dataset.choice && s) { save(s.id, b.dataset.choice); result(s, choice(s, b.dataset.choice), true); return; }
    if (b.dataset.act === 'again') question(s, true);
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

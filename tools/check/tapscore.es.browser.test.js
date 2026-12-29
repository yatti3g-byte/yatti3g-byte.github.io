// TapScore スペイン語版の、試合の文を作る言葉（data/es/engine.js。TapScore/I18N.md 段階5a）と、スペイン語の決まりを確かめる。
// - スペイン語の表に、日本語の表の項目がすべてある（日本語に倒れた項目がない）
// - 同じ試合を日本語版とスペイン語版で計算すると、数字（得点・安打・失策・回ごとの得点・残塁・個人成績・投手成績）が同じ
// - 経過の文から打席の種類（三振・四死球・四球・犠打・振り逃げ）を見分けた結果が、日本語版と同じ（KIND_RE と kindText が文と合っている）
// - 成績表のマスは英語版と同じ番号式。経過の文に日本語・英語の野球の言葉が混ざらない
// - 回・日付・守備位置・名前のない選手の書き方
// - スペイン語の決まり：保存キーの接頭辞 tapscore-es-、端末の共有、読み取りアプリの取り込みなし、名簿のCSVのスペイン語の形（書き出し）と、どの言語の形も読めること
// あわせて、画面の文言とAI相談の文（data/es/ui.js。段階5b・5c）を確かめる。
// - スペイン語の表に、日本語の表の key（AI相談の文 cq.* も含む）がすべてあり、ほかの key はない。{name} の印とHTMLのタグが日本語と同じ。日本語の字がない
// - 呼びかけは男女どちらにも読める書き方（¿Eres nuevo?・listo・niño などを使わない）
// - スペイン語版の画面（ホーム・見本の試合の各タブ・シート・選手カルテ・選手のページ・名簿・すべてのチュートリアル）に、
//   AI相談の部分も含めて日本語の字が出ない。見本の選手名・チーム名はスペイン語
// - AI相談の文（選手・試合・チーム × 質問すべて × 名前を伏せる／伏せない × 前提あり）に、日本語の字と埋まっていない {name} の印がなく、
//   スペイン語で答える指示がある。投手の質問だけ、肩・ひじの安全の文（DUGOUTTOOLS.md §7）が相談文と画面に入る
// 本物の入口（/TapScore/es/）は tapscore.entry.browser.test.js で確かめる。ここでは比べやすいよう、日本語の入口の lang を es にし、data/es/engine.js・ui.js を読ませたページで開く。
import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const NOW = new Date("2026-05-03T03:00:00Z");

async function open(context, base, lang) {
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  if (lang === "es") {
    await page.route(/\/TapScore\/(index\.html)?(\?.*)?(#.*)?$/, async route => {
      const response = await route.fetch();
      route.fulfill({ response, body: (await response.text()).replace('<html lang="ja"', '<html lang="es"')
        .replace('<script src="/TapScore/langs.js"></script>', '<script src="/TapScore/data/es/engine.js"></script>\n<script src="/TapScore/data/es/ui.js"></script>\n<script src="/TapScore/langs.js"></script>') });
    });
  }
  await page.addInitScript(() => { if (sessionStorage.getItem("seeded")) return; sessionStorage.setItem("seeded", "1"); localStorage.clear(); });
  await page.clock.setFixedTime(NOW);
  await page.goto(base + "/TapScore/");
  await page.waitForSelector("#main *");
  return { page, errors };
}

// 1つの試合を計算して、数字と、打席ごとの見分けの結果と、マスの文字を集める
const SUMMARY = id => {
  const S = replay(games[id]);
  const nums = o => { const r = {}; Object.keys(o).sort().forEach(k => { if (typeof o[k] === "number") r[k] = o[k]; }); return r; };
  return {
    R: S.R, H: S.H, E: S.E, line: S.line, lob: S.lob,
    bat: [0, 1].map(t => [...S.bst[t].values()].map(nums)),
    pit: [0, 1].map(t => [...S.pst[t].values()].map(nums)),
    kinds: S.log.filter(e => e.k === "pa").map(e => ["k", "bb", "walk", "sac", "kd"].map(k => KIND_RE[k].test(e.text) ? 1 : 0).join("")),
    types: [0, 1].map(t => [...S.bst[t].values()].map(b => b.pas.map(p => p.type + ":" + (p.hr ? 1 : 0)))),
    labels: [0, 1].map(t => [...S.bst[t].values()].map(b => b.pas.map(p => p.lbl))),
    texts: S.log.map(e => e.text + (e.sub ? " / " + e.sub : ""))
  };
};

test("TapScore スペイン語版の試合の文（data/es/engine.js）", { timeout: 240000 }, async () => {
  const server = await startServer(ROOT);
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ timezoneId: "Asia/Tokyo", viewport: { width: 375, height: 844 }, serviceWorkers: "block" });
    const { page: ja, errors: jaErrors } = await open(context, base, "ja");
    // 日本語版で見本の試合（途中・終了・体験用の8試合）を作り、同じデータを英語版に入れる
    const data = await ja.evaluate(() => { makeSample(false); makeSample(true); ensureStory(); return JSON.stringify(games); });
    const ids = await ja.evaluate(() => Object.keys(games).filter(id => (games[id].ev || []).length).sort());
    assert.ok(ids.length >= 5, "見本の試合ができている");

    const { page: en, errors: enErrors } = await open(context, base, "es");
    await en.evaluate(d => { const G = JSON.parse(d); Object.keys(games).forEach(k => delete games[k]); Object.assign(games, G); }, data);

    // 英語の表に、日本語の表の項目がすべてある
    const keys = await en.evaluate(() => ({ lang: ENGINE_LANG, ja: Object.keys(ENGINE_TEXT.ja).sort(), es: Object.keys(ENGINE_TEXT.es).sort() }));
    assert.equal(keys.lang, "es");
    assert.deepEqual(keys.es, keys.ja, "スペイン語の表の項目が日本語の表と同じ");

    for (const id of ids) {
      const a = await ja.evaluate(SUMMARY, id), b = await en.evaluate(SUMMARY, id);
      assert.deepEqual([b.R, b.H, b.E, b.line, b.lob], [a.R, a.H, a.E, a.line, a.lob], id + "：得点・安打・失策・回ごとの得点・残塁");
      assert.deepEqual(b.bat, a.bat, id + "：個人の打撃成績");
      assert.deepEqual(b.pit, a.pit, id + "：投手成績");
      assert.deepEqual(b.kinds, a.kinds, id + "：経過の文からの打席の種類の見分け");
      assert.deepEqual(b.types, a.types, id + "：打席の種類");
      b.labels.flat(2).forEach(l => assert.match(l, /^(?:(?:1B|2B|3B|HR|G|F|L|DP|SAC|SF|E)[1-9]?|FC|K|ꓘ|K-D3|BB|HBP)$/, id + "：マスの文字 " + l));
      // 選手名・チーム名は見本の日本語のままなので、野球の言葉が日本語で残っていないことを見る
      b.texts.forEach(t => assert.doesNotMatch(t, /ゴロ|フライ|ライナー|ヒット|安打|三振|四球|死球|犠|失策|エラー|野選|走者|生還|打者|アウト|塁|盗塁|暴投|捕逸|交代|打順|試合終了|回[表裏]/, id + "：経過の文に日本語の野球の言葉がない " + t));
      b.texts.forEach(t => assert.doesNotMatch(t, /Groundout|Flyout|Lineout|Single|Strikeout|Walk|Hit by pitch|Stolen base|batter|runner|Visitors/, id + "：経過の文に英語の言葉が混ざらない " + t));
    }

    // 画面を描いても、英語の表から日本語に倒れた項目がない
    const missing = await en.evaluate(async ids => {
      for (const id of ids) for (const tab of ["log", "sheet", "stats"]) { ui.gid = id; ui.tab = tab; ui.S = null; render(); }
      ui.gid = null; render();
      return window.TS_ENGINE_MISSING.slice();
    }, ids);
    assert.deepEqual(missing, []);

    // 書き方の見本
    const spot = await en.evaluate(() => ({
      labels: [["GO", 6], ["FO", 8], ["1B", 7], ["2B", 9], ["HR", 8], ["DP", 6], ["SAC", 1], ["SF", 9], ["E", 6], ["FC", 4], ["1B", 0], ["GO", 0]].map(([r, f]) => ET.paLabel(r, f, POS, PL, NL)),
      texts: [["1B", 7], ["1B", 6], ["GO", 6], ["E", 6], ["FC", 4], ["HR", 0]].map(([r, f]) => resText(r, f)),
      inning: [ET.inning(5, 0), ET.inning(5, 1)], date: fmtDate("2026-05-03"), short: md("2026-05-03"), pos: POS.slice(1),
      unknown: [pname(null, 2), shortName(pname(null, 2))]
    }));
    assert.deepEqual(spot.labels, ["G6", "F8", "1B7", "2B9", "HR8", "DP6", "SAC1", "SF9", "E6", "FC", "1B", "G"]);
    assert.deepEqual(spot.texts, ["Sencillo al jardín izquierdo", "Hit de cuadro al campocorto", "Rodado al campocorto", "Se embasa por error del campocorto", "Jugada de selección a segunda", "Jonrón"]);
    assert.deepEqual(spot.inning, ["Alta del 5", "Baja del 5"]);
    assert.equal(spot.date, "3 de mayo de 2026");
    assert.equal(spot.short, "3/5");
    assert.deepEqual(spot.pos, ["P", "C", "1B", "2B", "3B", "SS", "LF", "CF", "RF", "BD"]);
    assert.deepEqual(spot.unknown, ["Sin nombre (turno 3)", "Sin nombre"]);

    // 三振のマス：空振り K・見逃し ꓘ。四球 BB・死球 HBP。日本語版はどれも今のまま（三振・四球・死球）
    const marks = async page => page.evaluate(() => {
      const g = { name: "t", date: "2026-05-03", inn: 7, teams: ["A", "B"], lu: [[{ n: "a1", p: 1 }, { n: "a2", p: 2 }, { n: "a3", p: 3 }, { n: "a4", p: 4 }], [{ n: "b1", p: 1 }]],
        ev: [{ t: "p", k: "S" }, { t: "p", k: "S" }, { t: "p", k: "S" }, { t: "p", k: "C" }, { t: "p", k: "C" }, { t: "p", k: "C" }, { t: "pa", k: "BB" }, { t: "pa", k: "HBP" }] };
      const S = replay(g); return [...S.bst[0].values()].map(b => b.pas.map(p => p.lbl).join(","));
    });
    assert.deepEqual(await en.evaluate(() => [ET.kLabel, ET.kLabelL, ET.bbLabel, ET.hbpLabel, ET.kd]), ["K", "ꓘ", "BB", "HBP", "K-D3"]);
    // スペイン語の決まり（langs.js の行・名簿のCSVの形。I18N.md 決定2・5・8）
    const rules = await en.evaluate(() => ({ prefix: STORE_PREFIX, share: SHARE_MODE, reader: READER_IMPORT, pc: PITCHCOUNT_LINK, app: APP_URL,
      csv: rosterCSV({ clubName: "Osos", teams: [{ name: "", players: [{ name: "García", number: "7", nick: "Pepe" }] }], opponents: ["Halcones"] }),
      file: rosterFileName({ clubName: "Osos" }),
      readEs: rosterFromCSV("Equipo,Número,Apellido,Apodo\r\nA,8,López,Lalo\r\n[Rival],,Águilas,\r\n", "Lista_Osos_20260501.csv"),
      readJa: rosterFromCSV("チーム,背番号,名前（姓）,別名（下の名前など）\r\n,1,山田,太郎\r\n【相手チーム】,,ホークス,\r\n", "名簿_ベアーズ_20260501.csv"),
      readEn: rosterFromCSV("Team,Number,Last name,Nickname\r\nA,8,Brown,Bo\r\n[Opponent],,Eagles,\r\n", "Roster_Bears_20260501.csv") }));
    assert.deepEqual([rules.prefix, rules.share, rules.reader], ["tapscore-es-", "native", false]);
    assert.equal(rules.app, "https://yatti3g-byte.github.io/TapScore/es/");
    assert.match(rules.pc, /href="https:\/\/yatti3g-byte\.github\.io\/PitchCount\/es\/"/, "PitchCount のスペイン語版へ");
    assert.equal(rules.csv, "\ufeffEquipo,Número,Apellido,Apodo\r\n,7,García,Pepe\r\n[Rival],,Halcones,");
    assert.equal(rules.file, "Lista_Osos_20260503.csv");
    assert.deepEqual([rules.readEs.clubName, rules.readEs.teams[0].name, rules.readEs.teams[0].players[0], rules.readEs.opponents], ["Osos", "A", { number: "8", name: "López", nick: "Lalo" }, ["Águilas"]]);
    assert.deepEqual([rules.readJa.clubName, rules.readJa.teams[0].players[0].name, rules.readJa.opponents], ["ベアーズ", "山田", ["ホークス"]]);
    assert.deepEqual([rules.readEn.clubName, rules.readEn.teams[0].players[0].name, rules.readEn.opponents], ["Bears", "Brown", ["Eagles"]]);
    // 日本語版でも、スペイン語の形の名簿を読める
    const jaRead = await ja.evaluate(() => { const R = rosterFromCSV("Equipo,Número,Apellido,Apodo\r\nA,8,López,Lalo\r\n[Rival],,Águilas,\r\n", "Lista_Osos_20260501.csv"); return [R.clubName, R.teams[0].players[0].name, R.opponents]; });
    assert.deepEqual(jaRead, ["Osos", "López", ["Águilas"]]);
    const enMarks = await marks(en), jaMarks = await marks(ja);
    assert.deepEqual(enMarks, ["K", "ꓘ", "BB", "HBP"]);
    assert.deepEqual(jaMarks, ["三振", "三振", "四球", "死球"]);

    assert.deepEqual(enErrors, []);
    assert.deepEqual(jaErrors, []);
    await context.close();
  } finally {
    await browser.close();
    server.close();
  }
});

test("TapScore スペイン語版の画面の文言（data/es/ui.js）", { timeout: 240000 }, async () => {
  const server = await startServer(ROOT);
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ timezoneId: "America/Mexico_City", viewport: { width: 375, height: 844 }, serviceWorkers: "block" });
    const { page: es, errors } = await open(context, base, "es");

    // 表：key・{name} の印・タグ・日本語の字
    const table = await es.evaluate(() => ({ lang: UI_LANG, ja: UI_STRINGS.ja, es: UI_STRINGS.es }));
    assert.equal(table.lang, "es");
    const want = Object.keys(table.ja).sort();
    assert.deepEqual(Object.keys(table.es).sort(), want, "スペイン語の表の key（AI相談の文 cq.* も含め、日本語の表と同じ）");
    const vars = t => [...new Set(String(t).match(/\{\w+\}/g) || [])].sort().join(",");
    const tags = t => (String(t).match(/<\/?\w+>/g) || []).join("");
    for (const k of want) {
      assert.equal(vars(table.es[k]), vars(table.ja[k]), k + "：{name} の印");
      assert.equal(tags(table.es[k]), tags(table.ja[k]), k + "：HTMLのタグ");
      assert.doesNotMatch(table.es[k], /[\u3040-\u30ff\u3400-\u9fff]/, k + "：日本語の字");
    }
    ["sample.players", "sample.oppPlayers", "sample.oppRelief"].forEach(k => assert.match(table.es[k], /^[A-Za-zÁÉÍÓÚÑÜáéíóúñü]+(,[A-Za-zÁÉÍÓÚÑÜáéíóúñü]+)*$/, k));
    // 呼びかけは男女どちらにも読める書き方（BaseballDecode/GLOSSARY.md の決まり）。読む人や子どもを男性形で指す言い方を使わない
    // （「jugador」「lanzador」など役割の名前はよい）
    const gendered = /¿Eres nuev[oa]s?\?|\b(?:estás|estáis|eres|sé) (?:listo|nuevo|seguro|preparado|bienvenido)s?\b|\bbienvenidos?\b|\bniños?\b|\bniñas?\b|\bhijos?\b|\bhijas?\b/i;
    for (const k of want) assert.doesNotMatch(table.es[k], gendered, k + "：男女どちらにも読める書き方にする");

    // 画面：AI相談の部分も含めて、日本語の字が出ない
    const seen = await es.evaluate(async () => {
      const out = [], jp = /[\u3040-\u30ff\u3400-\u9fff]/, wait = () => new Promise(r => setTimeout(r, 20));
      const grab = where => {
        ["main", "sheet", "tour"].forEach(id => {
          const el = document.getElementById(id); if (!el) return;
          const c = el.cloneNode(true);
          c.querySelectorAll('.langs a[lang="ja"]').forEach(x => x.remove()); // 言語の切りかえの「日本語」だけは除く
          const t = (c.textContent || "") + " " + [...c.querySelectorAll("[aria-label],[placeholder],[title],[alt]")].map(x => ["aria-label", "placeholder", "title", "alt"].map(a => x.getAttribute(a) || "").join(" ")).join(" ");
          const m = t.replace(/\s+/g, " ").match(new RegExp(".{0,20}" + jp.source + "+.{0,20}", "g"));
          if (m) out.push(where + "#" + id + "：" + m.slice(0, 3).join(" ／ "));
        });
      };
      const realToast = toast; toast = m => { if (jp.test(m)) out.push("toast：" + m); };
      try {
        ui.view = null; ui.gid = null; render(); grab("ホーム");
        acts.demo(); await wait(); grab("1分体験");
        if (ui.tour != null) tourEnd();
        makeSample(false); makeSample(true);
        const ids = Object.keys(games).filter(id => games[id].sample).sort();
        for (const id of ids) for (const tab of ["score", "log", "stats", "lineup"]) { ui.view = null; ui.gid = id; ui.tab = tab; ui.S = null; render(); grab("試合 " + games[id].name + " " + tab); }
        ui.gid = ids.find(id => replay(games[id]).ended); ui.tab = "stats"; ui.S = null; render();
        for (const sh of ["more", "plim", "end", "share"]) { try { openSheet(sh); await wait(); grab("シート " + sh); } catch (e) { out.push("シート " + sh + " を開けない：" + e.message); } closeSheet(); }
        for (const a of ["gset", "dec", "img"]) { try { await acts[a](); await wait(); grab("シート " + a); } catch (e) { out.push("シート " + a + " を開けない：" + e.message); } closeSheet(); }
        ui.gid = null; ui.view = null; render(); openSheet("new"); grab("シート new"); closeSheet();
        ui.view = "players"; ui.pv = { team: "", pid: null, edit: false, sq: "" }; render(); grab("選手カルテ");
        const pids = []; CLUBS.forEach(c => c.teams.forEach(t => t.players.forEach(p => pids.push(p.id))));
        for (const pid of pids.slice(0, 4)) { ui.pv = { team: findPlayer(pid).t.id, pid, edit: false, sq: "" }; render(); grab("選手 " + findPlayer(pid).p.name); }
        ui.view = "roster"; ui.rd = null; render(); grab("名簿");
        ui.view = null; render(); acts.tours(); grab("チュートリアルの一覧"); closeSheet();
        for (const key of TOUR_KEYS) {
          if (key === "demo") continue;
          tourStart(key);
          for (let i = 0; i < TOURS[key].steps.length && ui.tour != null; i++) { grab("チュートリアル " + key + " " + ui.tour); if (ui.tour === TOURS[key].steps.length - 1) break; ui.tour++; tourShow(); }
          if (ui.tour != null) tourEnd();
        }
        out.push("names:" + [...new Set(Object.values(games).filter(g => g.sample).flatMap(g => g.teams))].sort().join(","));
        // AI相談の文（選手・試合・チーム × 質問すべて × 名前を伏せる／伏せない × 前提あり）
        const texts = [];
        for (const pid of pids) for (const q of CQ.map(x => x.k)) for (const hide of [true, false]) texts.push(["選手 " + q, consultText(pid, { q, free: q === "free" ? "Mi pregunta" : "", hide, feel: "Se le ve con tensión al bate" })]);
        for (const id of ids) for (const q of GQ.map(x => x.k)) for (const hide of [true, false]) texts.push(["試合 " + q, gameConsultText(id, { q, free: q === "free" ? "Mi pregunta" : "", hide, feel: "Se le vio con cansancio al final" })]);
        const teams = []; CLUBS.forEach(c => c.teams.forEach(t => teams.push(t.id)));
        for (const tid of teams) for (const q of TQ.map(x => x.k)) for (const hide of [true, false]) texts.push(["チーム " + q, teamConsultText(tid, { q, free: q === "free" ? "Mi pregunta" : "", hide, feel: "" })]);
        texts.forEach(([where, t]) => {
          const m = t.match(new RegExp(".{0,30}" + jp.source + "+.{0,30}", "g")); if (m) out.push("相談文 " + where + "：" + m.slice(0, 2).join(" ／ "));
          const v = t.match(/\{\w+\}/g); if (v) out.push("相談文 " + where + "：埋まっていない印 " + v.join(","));
          if (!t.includes("Responde en español")) out.push("相談文 " + where + "：答える言葉の指示がない");
        });
        out.push("texts:" + texts.length);
        // 投手の質問だけ、肩・ひじの安全の文（DUGOUTTOOLS.md §7）が相談文と画面に入る
        const pid0 = pids.find(id => pitcherData(id).games.length) || pids[0], arm = ut("cq.armRule"), warn = ut("cq.armWarn");
        const box = q => { ui.view = "players"; ui.pv = { team: findPlayer(pid0).t.id, pid: pid0, edit: false, sq: "" }; ui.cq = { scope: "player", key: pid0, q, free: "", feel: "", hide: true, edited: null }; ui.cqCache = null; return consultHTML(pid0); };
        out.push("arm:" + [consultText(pid0, { q: "pitch", hide: true }).includes(arm), consultText(pid0, { q: "grow", hide: true }).includes(arm), box("pitch").includes(warn), box("grow").includes(warn)].join(","));
        out.push("warn:" + warn);
      } finally { toast = realToast; }
      return { out, missing: window.TS_UI_MISSING_STRINGS.slice() };
    });
    assert.equal(seen.out.find(x => x.startsWith("names:")), "names:Halcones de Muestra,Leones de Muestra,Osos de Muestra,Águilas de Muestra", "スペイン語版の見本のチーム名");
    assert.ok(+seen.out.find(x => x.startsWith("texts:")).slice(6) > 50, "AI相談の文をいくつも作った");
    assert.equal(seen.out.find(x => x.startsWith("arm:")), "arm:true,false,true,false", "投手の質問だけ、肩・ひじの安全の文が相談文と画面に入る");
    assert.equal(seen.out.find(x => x.startsWith("warn:")), "warn:Los jugadores con dolor o molestias en el hombro o el codo no deben consultar a la IA ni lanzar.", "画面の安全の文は DUGOUTTOOLS.md §7 のスペイン語の形");
    assert.deepEqual(seen.out.filter(x => !/^(names|texts|arm|warn):/.test(x)), [], "スペイン語版の画面とAI相談の文に日本語の字が出ない");
    assert.deepEqual(seen.missing, [], "スペイン語の表にない key がない");
    assert.deepEqual(errors, []);
    await context.close();
  } finally {
    await browser.close();
    server.close();
  }
});

// TapScore 英語版の、試合の文を作る言葉（data/en/engine.js。TapScore/I18N.md 段階4b）を確かめる。
// - 英語の表に、日本語の表の項目がすべてある（日本語に倒れた項目がない）
// - 同じ試合を日本語版と英語版で計算すると、数字（得点・安打・失策・回ごとの得点・残塁・個人成績・投手成績）が同じ
// - 経過の文から打席の種類（三振・四死球・四球・犠打・振り逃げ）を見分けた結果が、日本語版と同じ（KIND_RE と kindText が文と合っている）
// - 成績表のマスは番号式（G6・F8・1B7・DP6・SAC1・SF9・E6・FC）、空振り三振 K・見逃し三振 ꓘ・振り逃げ K-D3・四球 BB・死球 HBP
// - 回・日付・守備位置・名前のない選手の書き方
// 英語版の入口はまだないので（段階4e で出す）、日本語の入口の lang を en にし、data/en/engine.js を読ませたページで開く。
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
  if (lang === "en") {
    await page.route(/\/TapScore\/(index\.html)?(\?.*)?(#.*)?$/, async route => {
      const response = await route.fetch();
      route.fulfill({ response, body: (await response.text()).replace('<html lang="ja"', '<html lang="en"')
        .replace('<script src="/TapScore/langs.js"></script>', '<script src="/TapScore/data/en/engine.js"></script>\n<script src="/TapScore/langs.js"></script>') });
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

test("TapScore 英語版の試合の文（data/en/engine.js）", { timeout: 240000 }, async () => {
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

    const { page: en, errors: enErrors } = await open(context, base, "en");
    await en.evaluate(d => { const G = JSON.parse(d); Object.keys(games).forEach(k => delete games[k]); Object.assign(games, G); }, data);

    // 英語の表に、日本語の表の項目がすべてある
    const keys = await en.evaluate(() => ({ lang: ENGINE_LANG, ja: Object.keys(ENGINE_TEXT.ja).sort(), en: Object.keys(ENGINE_TEXT.en).sort() }));
    assert.equal(keys.lang, "en");
    assert.deepEqual(keys.en, keys.ja, "英語の表の項目が日本語の表と同じ");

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
    assert.deepEqual(spot.texts, ["Single to left", "Infield single to shortstop", "Groundout to shortstop", "Reached on an error by the shortstop", "Fielder's choice to second", "Home run"]);
    assert.deepEqual(spot.inning, ["Top 5", "Bot 5"]);
    assert.equal(spot.date, "May 3, 2026");
    assert.equal(spot.short, "5/3");
    assert.deepEqual(spot.pos, ["P", "C", "1B", "2B", "3B", "SS", "LF", "CF", "RF", "DH"]);
    assert.deepEqual(spot.unknown, ["Unknown (batting 3)", "Unknown"]);

    // 三振のマス：空振り K・見逃し ꓘ。四球 BB・死球 HBP。日本語版はどれも今のまま（三振・四球・死球）
    const marks = async page => page.evaluate(() => {
      const g = { name: "t", date: "2026-05-03", inn: 7, teams: ["A", "B"], lu: [[{ n: "a1", p: 1 }, { n: "a2", p: 2 }, { n: "a3", p: 3 }, { n: "a4", p: 4 }], [{ n: "b1", p: 1 }]],
        ev: [{ t: "p", k: "S" }, { t: "p", k: "S" }, { t: "p", k: "S" }, { t: "p", k: "C" }, { t: "p", k: "C" }, { t: "p", k: "C" }, { t: "pa", k: "BB" }, { t: "pa", k: "HBP" }] };
      const S = replay(g); return [...S.bst[0].values()].map(b => b.pas.map(p => p.lbl).join(","));
    });
    assert.deepEqual(await en.evaluate(() => [ET.kLabel, ET.kLabelL, ET.bbLabel, ET.hbpLabel, ET.kd]), ["K", "ꓘ", "BB", "HBP", "K-D3"]);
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

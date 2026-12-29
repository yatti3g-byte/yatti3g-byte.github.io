// TapScore の言語ごとの決まり（多言語化の段階4a の土台。TapScore/I18N.md 決定2・4・5・8・9）を確かめる。
// - 保存キーは言語ごと（langs.js の storagePrefix。tapscore- で始まらない値は使わない）。英語版は日本語版の保存と前の名前のキーを読まない・移さない・消さない
// - 速報の送り方：日本語は LINE、ほかの言語は端末の共有（使えない端末はコピー。送れた・やめたときは何も出さない）
// - 読み取りアプリの結果（HTML）の取り込み：日本語版だけ。TapScore が書き出した試合のHTMLは、どの言語でも取り込める
// - 名簿のCSV：書き出しは画面の言語の形。読み込みは日本語・英語どちらの形も受け付ける
// - 書き出した試合のHTMLの lang、共有画像の帯のURL、PitchCount へのリンクは、その言語のもの
// - langs.js が読めないときは日本語だけで動く
// 英語版の入口はまだないので（段階4e で出す）、日本語の入口の lang を en にしたページで開く
// （言語別データ data/en/ がまだないので、文言は日本語に倒れる）。
import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const NOW = new Date("2026-05-03T03:00:00Z");
const JA_KEYS = {
  "tapscore-games-v1": JSON.stringify({ g1: { name: "日本語版の試合", date: "2026-05-01", inn: 7, teams: ["A", "B"], lu: [[], []], ev: [] } }),
  "tapscore-clubs-v1": JSON.stringify({ v: 1, clubs: [{ id: "c1", clubName: "日本語版のクラブ", teams: [{ id: "t1", name: "", players: [{ id: "p1", name: "山田", number: "1" }] }] }] }),
  "team-scorebook-games": JSON.stringify({ old: { name: "前の名前の試合", date: "2026-04-01", inn: 7, teams: ["A", "B"], lu: [[], []], ev: [] } }),
  "scorebook-roster-v2": JSON.stringify({ clubName: "前の名前の名簿", players: [] })
};

async function open(context, base, { lang = "ja", noLangs = false, seed = JA_KEYS } = {}) {
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  if (lang === "en") {
    await page.route(/\/TapScore\/(index\.html)?(\?.*)?(#.*)?$/, async route => {
      const response = await route.fetch();
      route.fulfill({ response, body: (await response.text()).replace('<html lang="ja"', '<html lang="en"') });
    });
  }
  if (noLangs) await page.route(/\/TapScore\/langs\.js$/, route => route.abort());
  await page.addInitScript(values => {
    if (sessionStorage.getItem("seeded")) return;
    sessionStorage.setItem("seeded", "1");
    localStorage.clear();
    Object.keys(values).forEach(k => localStorage.setItem(k, values[k]));
  }, seed);
  await page.clock.setFixedTime(NOW);
  await page.goto(base + "/TapScore/");
  await page.waitForSelector("#main *");
  return { page, errors };
}

const snapshot = page => page.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k); } return o; });

test("TapScore の言語ごとの決まり（保存・速報の送り方・読み取りの取り込み・名簿のCSV・書き出し）", { timeout: 180000 }, async () => {
  const server = await startServer(ROOT);
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ timezoneId: "Asia/Tokyo", viewport: { width: 375, height: 844 }, serviceWorkers: "block" });

    // ---- 英語版 ----
    const { page: en, errors: enErrors } = await open(context, base, { lang: "en" });
    const info = await en.evaluate(() => ({ lang: UI_LANG, prefix: STORE_PREFIX, share: SHARE_MODE, reader: READER_IMPORT, ls: LS, legacy: LEGACY_LS,
      games: Object.values(games).map(g => g.name), clubs: CLUBS.map(c => c.clubName), appUrl: APP_URL, pc: PITCHCOUNT_LINK,
      accept: (document.getElementById("fin") || {}).accept || "" }));
    assert.equal(info.lang, "en");
    assert.equal(info.prefix, "tapscore-en-");
    assert.equal(info.ls, "tapscore-en-games-v1");
    assert.equal(info.legacy, null);
    assert.equal(info.share, "native");
    assert.equal(info.reader, false);
    assert.ok(!info.games.includes("日本語版の試合") && !info.games.includes("前の名前の試合"), "英語版に日本語版の試合が出ない");
    assert.ok(!info.clubs.includes("日本語版のクラブ") && !info.clubs.includes("前の名前の名簿"), "英語版に日本語版の名簿が出ない");
    assert.equal(info.appUrl, "https://yatti3g-byte.github.io/TapScore/en/");
    assert.match(info.pc, /href="https:\/\/yatti3g-byte\.github\.io\/PitchCount\/en\/"/);

    // 見本の試合を入れて、速報のボタン・保存・書き出しを見る
    await en.evaluate(() => { acts["sample-go"]({ dataset: { v: "1" } }); });
    await en.waitForSelector("nav.top .linebtn");
    const btn = await en.evaluate(() => { const b = document.querySelector("nav.top .linebtn"); return { cls: b.className, text: b.textContent }; });
    assert.match(btn.cls, /\bnative\b/);
    assert.equal(btn.text, await en.evaluate(() => ut("game.shareNews")));
    const doc = await en.evaluate(() => resultDocHTML(ui.gid, games[ui.gid]));
    assert.match(doc, /^<!DOCTYPE html>\n<html lang="en">/);

    // 速報を端末の共有で送る：コピーを先に始め、LINE は開かない。知らせは共有の結果とコピーの結果で分ける
    const flows = await en.evaluate(async () => {
      const out = [], realToast = toast, realOpen = window.open, real = { copy: DTShare.copy, share: DTShare.share };
      toast = m => out.push("toast:" + m);
      window.open = u => { out.push("open:" + u); return null; };
      try {
        for (const r of ["shared", "cancelled", "unsupported", "failed"]) for (const ok of [true, false]) {
          out.push("--" + r + "/" + ok);
          DTShare.copy = t => { out.push("copy:" + (t.includes(ut("line.foot")) ? "foot" : "nofoot")); return Promise.resolve(ok); };
          DTShare.share = d => { out.push("share:" + (d.text ? "text" : "") + (d.url ? "+url" : "")); return Promise.resolve(r); };
          acts.line(); await new Promise(res => setTimeout(res, 30));
        }
      } finally { toast = realToast; window.open = realOpen; DTShare.copy = real.copy; DTShare.share = real.share; }
      return out;
    });
    assert.ok(!flows.some(x => x.startsWith("open:")), "英語版は LINE を開かない");
    const want = ok => ["copy:foot", "share:text"].concat(ok);
    const block = key => flows.slice(flows.indexOf("--" + key) + 1, flows.indexOf("--" + key) + 4).filter(x => !x.startsWith("--"));
    const copied = await en.evaluate(() => "toast:" + ut("line.copiedNative")), fail = await en.evaluate(() => "toast:" + ut("line.copyFail"));
    assert.deepEqual(block("shared/true"), want([]));
    assert.deepEqual(block("cancelled/false"), want([]));
    assert.deepEqual(block("unsupported/true"), want([copied]));
    assert.deepEqual(block("unsupported/false"), want([fail]));
    assert.deepEqual(block("failed/true"), want([copied]));

    // 読み取りアプリの結果（HTML）は取り込まない。TapScore が書き出した試合のHTMLは取り込める
    const reader = await en.evaluate(async () => {
      const out = [], realToast = toast, realRecv = receiveGame, wait = () => new Promise(res => setTimeout(res, 100));
      toast = m => out.push("toast:" + m);
      receiveGame = d => { out.push("receive:" + (d && d.app)); return true; };
      const n = Object.keys(games).length;
      try {
        await openAnyFile(new File(["<!DOCTYPE html><html><body>読み取り</body></html>"], "x.html", { type: "text/html" })); await wait();
        out.push("--");
        await openAnyFile(new File([resultDocHTML(ui.gid, games[ui.gid])], "game.html", { type: "text/html" })); await wait();
      } finally { toast = realToast; receiveGame = realRecv; }
      return { out, same: Object.keys(games).length === n, want: "toast:" + ut("file.notTapScore"), accept: document.getElementById("fin") ? document.getElementById("fin").accept : "" };
    });
    assert.deepEqual(reader.out, [reader.want, "--", "receive:TapScore"]);
    assert.ok(reader.same);
    if (reader.accept) assert.match(reader.accept, /\.html/, "「ファイルを開く」は試合のHTMLを選べる");

    // 名簿のCSV：英語の形で書き出し、日本語・英語どちらの形も読む
    const csv = await en.evaluate(() => {
      const R = { clubName: "Bears", teams: [{ name: "", players: [{ name: "Smith", number: "7", nick: "Joe" }] }], opponents: ["Hawks"] };
      const ja = "\ufeffチーム,背番号,名前（姓）,別名（下の名前など）\r\n,1,山田,太郎\r\n【相手チーム】,,ホークス,\r\n";
      const enText = "Team,Number,Last name,Nickname\r\nA,8,Brown,Bo\r\n[Opponent],,Eagles,\r\n";
      return { out: rosterCSV(R), name: rosterFileName({ clubName: "Bears" }), noClub: rosterFileName({}),
        ja: rosterFromCSV(ja, "名簿_ベアーズ_20260501.csv"), en: rosterFromCSV(enText, "Roster_Bears_20260501.csv"), enNo: rosterFromCSV(enText, "Roster_Team_20260501.csv") };
    });
    assert.equal(csv.out, "\ufeffTeam,Number,Last name,Nickname\r\n,7,Smith,Joe\r\n[Opponent],,Hawks,");
    assert.equal(csv.name, "Roster_Bears_20260503.csv");
    assert.equal(csv.noClub, "Roster_Team_20260503.csv");
    assert.deepEqual([csv.ja.clubName, csv.ja.teams[0].players[0], csv.ja.opponents], ["ベアーズ", { number: "1", name: "山田", nick: "太郎" }, ["ホークス"]]);
    assert.deepEqual([csv.en.clubName, csv.en.teams[0].name, csv.en.teams[0].players[0], csv.en.opponents], ["Bears", "A", { number: "8", name: "Brown", nick: "Bo" }, ["Eagles"]]);
    assert.equal(csv.enNo.clubName, "");

    // 保存：英語版が書いたキーは tapscore-en- だけ。日本語版の保存と前の名前のキーはそのまま残る
    await en.evaluate(() => { saveLocal(); saveRoster(CLUBS); });
    const after = await snapshot(en);
    Object.keys(JA_KEYS).forEach(k => assert.equal(after[k], JA_KEYS[k], k + " は英語版で変わらない"));
    const written = Object.keys(after).filter(k => !(k in JA_KEYS));
    assert.ok(written.length > 0);
    written.forEach(k => assert.ok(k.startsWith("tapscore-en-"), k + " は tapscore-en- で始まる"));
    assert.deepEqual(enErrors, []);
    await en.close();

    // ---- 日本語版：今のまま（LINE・読み取りの取り込みあり・日本語のCSV）。英語の形のCSVも読める ----
    const { page: ja, errors: jaErrors } = await open(context, base, { seed: {} });
    const jaInfo = await ja.evaluate(() => ({ lang: UI_LANG, prefix: STORE_PREFIX, share: SHARE_MODE, reader: READER_IMPORT, legacy: LEGACY_LS, appUrl: APP_URL, pc: PITCHCOUNT_LINK,
      csvName: rosterFileName({ clubName: "ベアーズ" }), en: rosterFromCSV("Team,Number,Last name,Nickname\r\nA,8,Brown,Bo\r\n[Opponent],,Eagles,\r\n", "Roster_Bears_20260501.csv") }));
    assert.deepEqual([jaInfo.lang, jaInfo.prefix, jaInfo.share, jaInfo.reader, jaInfo.legacy], ["ja", "tapscore-", "line", true, "team-scorebook-games"]);
    assert.equal(jaInfo.appUrl, "https://yatti3g-byte.github.io/TapScore/");
    assert.match(jaInfo.pc, /href="https:\/\/yatti3g-byte\.github\.io\/PitchCount\/"/);
    assert.equal(jaInfo.csvName, "名簿_ベアーズ_20260503.csv");
    assert.deepEqual([jaInfo.en.clubName, jaInfo.en.teams[0].players[0].name, jaInfo.en.opponents], ["Bears", "Brown", ["Eagles"]]);
    assert.deepEqual(jaErrors, []);
    await ja.close();

    // ---- langs.js が読めないとき：日本語だけで動く（lang が en でも日本語の決まり） ----
    const { page: none, errors: noneErrors } = await open(context, base, { lang: "en", noLangs: true, seed: {} });
    const noneInfo = await none.evaluate(() => ({ lang: UI_LANG, prefix: STORE_PREFIX, share: SHARE_MODE }));
    assert.deepEqual(noneInfo, { lang: "ja", prefix: "tapscore-", share: "line" });
    assert.deepEqual(noneErrors, []);
    await none.close();
    await context.close();
  } finally {
    await browser.close();
    server.close();
  }
});

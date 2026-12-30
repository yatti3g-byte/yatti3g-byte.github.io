// CoachSync の言語ごとに変わる動き（CoachSync/I18N.md 段階4a）を確かめる。
// 英語版の入口はまだないので、日本語の入口の <html lang> を en にし、英語の表の一部だけを入れて開く（足りない所は日本語に倒れる）。
// - 言語の表：入れた英語の文が出て、ない所は日本語に倒れ、欠けた key が記録される（画面の文言・ドリル図鑑と見本）
// - 保存：英語版は coachsync_en_saved_plans_v1 だけを読み書きする（日本語版のプランを読まず、書きかえない）。保存日時は時刻の数でも持ち、英語の形で出す
// - 帯と QR コード：英語の入口の URL。BaseballDecode へのリンク：英語版の入口。英語の語の名前がないリンクは出さない
// - BaseballDecode から届いたドリル：英語版では、向き（fit）と肩ひじの負担（arm）のコードがないものを受け取らない
// - 共有：英語版は端末の共有（日本語版は LINE用の文をコピー）
// - 紙：英語版は印刷の紙の大きさを決めない（日本語版は A4）。1枚に収まるかは段階4d で確かめる
// - 名前を伏せる：英語の班分けメンバー（Group A: …）とコーチ名（Coach …）も伏せる。テーマ欄に名前だけ書いたときも伏せる
import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const NOW = new Date("2026-05-03T16:00:00Z");
const EN_UI = { "menu-share.1": "Share", "p.list": ", ", "p.colon": ": ", "creditBandHtml.1": "Made with CoachSync · DugoutTools", "sharePlanText.title": "CoachSync practice plan" };
const EN_TEXT = { samples: { standard: { name: "Usual practice", desc: "Three groups rotate." } } };

const servers = [];

async function open(browser, { lang, seedJa = false, url }) {
  const server = await startServer(ROOT);
  servers.push(server);
  const base = `http://127.0.0.1:${server.address().port}`;
  const context = await browser.newContext({ viewport: { width: 375, height: 844 }, serviceWorkers: "block", timezoneId: "America/New_York" });
  await context.addInitScript(({ seedJa }) => {
    if (!sessionStorage.getItem("cs-test-init")) {
      sessionStorage.setItem("cs-test-init", "1");
      localStorage.clear();
      if (seedJa) localStorage.setItem("coachsync_saved_plans_v1", JSON.stringify([{ id: "ja1", practiceDate: "2026-04-01", overallTheme: "日本語のプラン", stations: [], savedAt: "4月1日 10:00" }]));
    }
    window.__shared = [];
    Object.defineProperty(navigator, "share", { configurable: true, value: data => { window.__shared.push(data); return Promise.resolve(); } });
  }, { seedJa });
  if (lang === "en") {
    await context.route(/\/CoachSync\/(index\.html)?(#.*)?$/, async route => {
      const response = await route.fetch();
      let body = await response.text();
      body = body.replace('<html lang="ja"', '<html lang="en"').replace('<script src="/CoachSync/langs.js"></script>',
        `<script>window.CS_UI_EN = ${JSON.stringify(EN_UI)}; window.CS_TEXT_EN = ${JSON.stringify(EN_TEXT)};</script>\n  <script src="/CoachSync/langs.js"></script>`);
      route.fulfill({ response, body });
    });
  }
  const page = await context.newPage();
  await page.clock.setFixedTime(NOW);
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.goto(base + (url || "/CoachSync/"));
  await page.waitForFunction(() => typeof applySample === "function" && document.querySelector("#stations-grid, main"));
  return { server, context, page, errors, base };
}

test("CoachSync の言語ごとに変わる動き（英語の表の一部で確かめる）", { timeout: 5 * 60 * 1000 }, async () => {
  const browser = await chromium.launch();
  try {
    // 英語
    const en = await open(browser, { lang: "en", seedJa: true });
    const p = en.page;
    const r = await p.evaluate(async () => {
      const wait = () => new Promise(r => setTimeout(r, 40));
      const out = {};
      out.lang = [UI_LANG, STORAGE_KEY, APP_URL, BD_BASE, document.documentElement.classList.contains("cs-paper-fit")];
      out.menu = document.querySelector('[data-i18n="menu-share.1"]').textContent;
      out.uiMissing = window.CS_UI_MISSING_STRINGS.slice();
      out.textMissing = window.CS_TEXT_MISSING.slice();
      out.sample = SAMPLES[0].name;
      // 保存
      applySample("standard", true); await wait();
      saveCurrentPlan(); await wait();
      out.keys = Object.keys(localStorage).filter(k => k.startsWith("coachsync")).sort();
      out.ja = JSON.parse(localStorage.getItem("coachsync_saved_plans_v1"));
      const enPlans = JSON.parse(localStorage.getItem("coachsync_en_saved_plans_v1"));
      out.enCount = enPlans.length;
      out.savedAtMs = typeof enPlans[0].savedAtMs;
      openSavedPlansModal(); await wait();
      out.list = document.getElementById("saved-modal").innerText;
      closeSavedPlansModal && closeSavedPlansModal();
      // 帯と BaseballDecode のリンク
      openBriefingModal(); await wait();
      out.band = document.getElementById("briefing-sheet").innerText;
      closeBriefingModal(); await wait();
      out.crossLinks = document.querySelectorAll(".cs-cross-links a").length;
      // 共有
      window.__shared.length = 0;
      await sharePlanText("hello");
      copyLineText(); await wait();
      out.shared = window.__shared.map(x => x.title + "|" + String(x.text).slice(0, 10));
      return out;
    });
    assert.deepEqual(r.lang, ["en", "coachsync_en_saved_plans_v1", "https://yatti3g-byte.github.io/CoachSync/en/", "/BaseballDecode/en/", true]);
    assert.equal(r.menu, "Share", "入口の HTML の文が英語の表から出る");
    assert.ok(r.uiMissing.length > 100 && !r.uiMissing.includes("menu-share.1"), "表にない key が記録され、入れた key は記録されない");
    assert.ok(r.textMissing.some(k => k.startsWith("drills.")) && !r.textMissing.includes("samples.standard.name"), "ドリル図鑑と見本の欠けが記録される");
    assert.equal(r.sample, "Usual practice");
    assert.deepEqual(r.keys, ["coachsync_en_saved_plans_v1", "coachsync_saved_plans_v1"]);
    assert.equal(r.ja.length, 1, "日本語版のプランを書きかえない");
    assert.equal(r.ja[0].overallTheme, "日本語のプラン");
    assert.equal(r.enCount, 1);
    assert.equal(r.savedAtMs, "number");
    assert.doesNotMatch(r.list, /日本語のプラン/, "日本語版のプランを一覧に出さない");
    assert.match(r.list, /May/, "保存日時を英語の形で出す");
    assert.match(r.band, /Made with CoachSync · DugoutTools/);
    assert.match(r.band, /yatti3g-byte\.github\.io\/CoachSync\/en\//, "帯の URL は英語の入口");
    assert.equal(r.crossLinks, 0, "英語の語の名前がない BaseballDecode のリンクは出さない");
    assert.deepEqual(r.shared.map(x => x.split("|")[0]), ["CoachSync practice plan", "CoachSync practice plan"], "英語版は端末の共有で送る");

    // 紙：英語版は印刷の紙の大きさを決めない（A4 でも Letter でも、その紙に合わせる）。1枚に収まるかは段階4d で確かめる
    assert.equal(await p.evaluate(() => [...document.querySelectorAll("style")].some(x => /@page\s*\{\s*size:\s*auto/.test(x.textContent))), true, "印刷の紙の大きさを決めない");

    // 名前を伏せる：英語の班分けメンバーとコーチ名
    const ai = await p.evaluate(async () => {
      const wait = () => new Promise(r => setTimeout(r, 40));
      applySample("standard", true); await wait();
      appState.stations[0].coachName = "Coach Brown";
      appState.stations[1].coachName = "Ms. Garcia";
      appState.groupMembers = "Group A (4): Tom Smith, Ken, Lucy, Sam\nGroup B: Mia, Leo\nRiley: Ava, Noah";
      appState.overallTheme = "Tom, Brown and Garcia";
      openAiModal(); await wait();
      document.getElementById("ai-mask").checked = true; refreshAiText();
      const t = document.getElementById("ai-text").value;
      closeAiModal();
      return t;
    });
    for (const name of ["Tom", "Smith", "Ken", "Lucy", "Sam", "Mia", "Leo", "Riley", "Ava", "Noah", "Brown", "Garcia"]) assert.doesNotMatch(ai, new RegExp("\\b" + name + "\\b"), name + " を伏せる");
    assert.match(ai, /Group A/, "班の見出しは残す");
    // 人数だけの書きこみ（「3 players」）は名前として扱わない
    assert.deepEqual(await p.evaluate(() => splitMemberNames("Tom, 3 players, 12, Lucy")), ["Tom", "Lucy"]);
    assert.deepEqual(en.errors, []);
    await en.context.close(); en.server.close();

    // BaseballDecode から届いたドリル：コードがないものは受け取らない
    const items = [{ id: "bat-001", name: "Tee drill", cat: "Hitting", goal: "Stay closed", fit: "all", arm: 1 }, { id: "pit-003", name: "Pickoff footwork", cat: "Pitching", goal: "Quick feet" }];
    const bd = await open(browser, { lang: "en", url: "/CoachSync/#bd=" + encodeURIComponent(JSON.stringify({ v: 1, items })) });
    const b = await bd.page.evaluate(() => ({ list: document.getElementById("bd-list").innerText, open: !document.getElementById("bd-modal").classList.contains("hidden"), toast: document.getElementById("toast-container").innerText }));
    assert.equal(b.open, true);
    assert.match(b.list, /Tee drill/);
    assert.doesNotMatch(b.list, /Pickoff footwork/, "コードのないドリルは受け取らない");
    assert.match(b.toast, /1件/, "受け取らなかったことを知らせる");
    await bd.context.close(); bd.server.close();

    // 日本語：LINE用の文をコピー（端末の共有は使わない）、前の保存キー
    const ja = await open(browser, { lang: "ja" });
    const j = await ja.page.evaluate(async () => {
      window.__shared.length = 0;
      let copied = null;
      window.copyTextFallback = t => { copied = t; };
      copyLineText();
      await new Promise(r => setTimeout(r, 40));
      return { shared: window.__shared.length, copied: !!copied, key: STORAGE_KEY, fit: document.documentElement.classList.contains("cs-paper-fit"), url: APP_URL, bd: BD_BASE };
    });
    assert.deepEqual(j, { shared: 0, copied: true, key: "coachsync_saved_plans_v1", fit: false, url: "https://yatti3g-byte.github.io/CoachSync/", bd: "/BaseballDecode/" });
    assert.deepEqual(ja.errors, []);
    await ja.context.close(); ja.server.close();
  } finally {
    await browser.close();
    for (const s of servers) s.close();
  }
});

// CoachSync の多言語化（CoachSync/I18N.md）の各段階で、日本語版が変わらないことを確かめる。
// main（変更の前）の版の CoachSync と、今の CoachSync を同じ時刻・同じ乱数で開き、
// 見本6つ × 組み方（ローテーション・ポジション別・レベル別）の画面・A4シート・LINE用の文・AI相談の文と、
// 保存したプランの中身を並べ比べる。
// main の版のサーバーは、CoachSync/ の中のファイル（入口・app.css・app.js、のちの言語別データ）を
// すべて main の版から出す（今の版の app.js を読んでしまわないように）。
// 意図した変更：段階1で、練習の評価を固定の値（hit・good・again）で保存するようにした（前は表示の文）。保存の比べ方で読みかえる。
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import http from "node:http";
import { test } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";
import { dropUpdated } from "./updated-date.mjs";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const NOW = new Date("2026-05-03T03:00:00Z"); // 日本時間 2026-05-03（日）12:00
const KEY = "coachsync_saved_plans_v1";
const OLD_RATING = { "◎ 狙い通り達成": "hit", "○ 概ね良好": "good", "△ 要継続反復": "again" };
// main の版がもう固定の値（hit など）なら、そのまま比べる

const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "application/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg"
};

function baselineFile(baseRef, pathname) {
  let rel = decodeURIComponent(pathname.slice(1));
  if (rel.endsWith("/")) rel += "index.html";
  try {
    return execFileSync("git", ["show", `${baseRef}:${rel}`], { cwd: ROOT, maxBuffer: 64 * 1024 * 1024 });
  } catch {
    return null;
  }
}

// 同じ乱数・同じ時刻にする（ドリルの行の id などが乱数から作られるため）
async function newPage(browser) {
  const context = await browser.newContext({ timezoneId: "Asia/Tokyo", viewport: { width: 375, height: 844 }, serviceWorkers: "block" });
  await context.addInitScript(() => {
    let seed = 12345;
    Math.random = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
    localStorage.clear();
  });
  const page = await context.newPage();
  await page.clock.setFixedTime(NOW);
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  return { context, page, errors };
}

async function capture(page, url) {
  await page.goto(url);
  await page.waitForFunction(() => typeof applySample === "function" && document.querySelector("#station-cards, main"));
  return page.evaluate(async () => {
    const wait = () => new Promise(r => setTimeout(r, 30));
    // 画面の HTML（段階1で <script> と <style> を別のファイルに移したので、それらを外して比べる。
    // 知らせ（トースト）は消えるまでの時間で残ったり消えたりするので外す）
    const bodyHtml = () => { const c = document.body.cloneNode(true); c.querySelectorAll("script, style, #toast-container > *").forEach(x => x.remove()); return c.innerHTML.replace(/\n\s*\n/g, "\n"); };
    const out = { start: document.body.innerText, cases: {} };
    let copied = null;
    window.copyTextFallback = text => { copied = text; };
    const ids = SAMPLES.map(x => x.id);
    for (const id of ids) {
      for (const layout of ["rotation", "position", "level"]) {
        applySample(id, true);
        await wait();
        if (layout !== "rotation") { setLayout(layout); await wait(); }
        const c = {};
        c.screen = bodyHtml();
        openBriefingModal(); await wait();
        c.sheet = document.getElementById("briefing-sheet").innerHTML;
        closeBriefingModal(); await wait();
        copied = null; copyLineText(); c.line = copied;
        openAiModal(); await wait();
        document.getElementById("ai-grade").value = "low";
        document.getElementById("ai-players").value = "14";
        document.getElementById("ai-ask").value = "待ち時間を減らしたい";
        refreshAiText();
        c.ai = document.getElementById("ai-text").value;
        document.getElementById("ai-mask").checked = false; refreshAiText();
        c.aiShown = document.getElementById("ai-text").value;
        document.getElementById("ai-mask").checked = true;
        closeAiModal(); await wait();
        out.cases[id + "/" + layout] = c;
      }
    }
    // 保存したプラン：評価を付けて保存し、一覧を開く
    applySample("standard", true); await wait();
    document.querySelector(".rating-btn").click(); await wait();
    out.ratingScreen = document.getElementById("rating-buttons").outerHTML;
    saveCurrentPlan(); await wait();
    openSavedPlansModal(); await wait();
    out.savedList = bodyHtml();
    out.saved = localStorage.getItem("coachsync_saved_plans_v1");
    return out;
  });
}

test("CoachSync の日本語版が、main の版と同じ", { timeout: 5 * 60 * 1000 }, async () => {
  const baseRef = process.env.GITHUB_REF === "refs/heads/main" ? "HEAD^" : `origin/${process.env.GITHUB_BASE_REF || "main"}`;
  const currentServer = await startServer(ROOT);
  const current = `http://127.0.0.1:${currentServer.address().port}/CoachSync/`;
  const baselineServer = http.createServer((req, res) => {
    const pathname = new URL(req.url, "http://localhost").pathname;
    const body = pathname.startsWith("/CoachSync/") ? baselineFile(baseRef, pathname) : null;
    if (pathname.startsWith("/CoachSync/") && !body) { res.writeHead(404); res.end(); return; }
    if (body) {
      const ext = (pathname.endsWith("/") ? ".html" : pathname.slice(pathname.lastIndexOf("."))).toLowerCase();
      res.writeHead(200, { "content-type": TYPES[ext] || "application/octet-stream" });
      res.end(body);
      return;
    }
    // CoachSync の外（shared/ など）は今の版から出す
    http.get(`http://127.0.0.1:${currentServer.address().port}${req.url}`, r => { res.writeHead(r.statusCode, r.headers); r.pipe(res); });
  });
  await new Promise(r => baselineServer.listen(0, "127.0.0.1", r));
  const baseline = `http://127.0.0.1:${baselineServer.address().port}/CoachSync/`;
  const browser = await chromium.launch();
  try {
    const a = await newPage(browser), b = await newPage(browser);
    const before = await capture(a.page, baseline);
    const after = await capture(b.page, current);
    assert.deepEqual(b.errors, [], "今の版でブラウザのエラー");

    // 保存：評価だけ、前の版の表示の文を固定の値に読みかえて比べる
    const beforeSaved = JSON.parse(before.saved), afterSaved = JSON.parse(after.saved);
    assert.equal(afterSaved[0].rating, "hit", "評価は固定の値で保存する");
    beforeSaved.forEach(p => { if (p.rating) p.rating = OLD_RATING[p.rating] ?? p.rating; });
    assert.deepEqual(afterSaved, beforeSaved, "保存したプランの中身");
    // 評価のボタン：data-val と onclick の値だけが変わる
    const fix = html => html.replace(/'◎ 狙い通り達成'|"◎ 狙い通り達成"|'○ 概ね良好'|"○ 概ね良好"|'△ 要継続反復'|"△ 要継続反復"/g, m => m[0] + OLD_RATING[m.slice(1, -1)] + m[0]).replace(/<!-- 評価：[^>]*-->/g, "");
    const strip = o => typeof o === "string" ? fix(o) : o && typeof o === "object" ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, strip(v)])) : o;
    delete before.saved; delete after.saved;
    const b2 = dropUpdated(strip(before)), a2 = dropUpdated(strip(after)); // 更新日は、アプリを変えるたびに変わる
    assert.equal(a2.start, b2.start, "最初の画面の文");
    for (const k of Object.keys(b2.cases)) assert.deepEqual(a2.cases[k], b2.cases[k], k);
    assert.deepEqual(Object.keys(a2.cases), Object.keys(b2.cases));
    assert.equal(a2.ratingScreen, b2.ratingScreen, "評価のボタン");
    assert.equal(a2.savedList, b2.savedList, "保存したプランの一覧");
    await a.context.close(); await b.context.close();
  } finally {
    await browser.close();
    currentServer.close();
    baselineServer.close();
  }
});

test("CoachSync：前の版で保存したプラン（評価が表示の文）を読みこめる。保存は shared/storage.v1.js を使う", { timeout: 2 * 60 * 1000 }, async () => {
  const server = await startServer(ROOT);
  const url = `http://127.0.0.1:${server.address().port}/CoachSync/`;
  const browser = await chromium.launch();
  try {
    const { context, page, errors } = await newPage(browser);
    await page.goto(url);
    await page.waitForFunction(() => typeof applySample === "function");
    const r = await page.evaluate(async () => {
      const wait = () => new Promise(r => setTimeout(r, 30));
      applySample("standard", true); await wait();
      saveCurrentPlan(); await wait();
      const plans = JSON.parse(localStorage.getItem("coachsync_saved_plans_v1"));
      const out = {};
      for (const [old, code] of [["◎ 狙い通り達成", "hit"], ["○ 概ね良好", "good"], ["△ 要継続反復", "again"], ["読めない値", ""]]) {
        plans[0].rating = old;
        localStorage.setItem("coachsync_saved_plans_v1", JSON.stringify(plans));
        openSavedPlansModal(); await wait();
        const label = (document.querySelector("#saved-plans-list, body").innerText.match(/\[[^\]]*\]/) || [""])[0];
        doRestoreSavedPlan(0); await wait();
        out[old] = { rating: appState.rating, pressed: [...document.querySelectorAll(".rating-btn")].filter(x => x.getAttribute("aria-pressed") === "true").map(x => x.dataset.val), label };
      }
      // shared/storage.v1.js を使っている（壊れたデータは消さずに「読めない」として扱う）
      localStorage.setItem("coachsync_saved_plans_v1", "{壊れた");
      out.broken = readSavedPlans();
      out.dt = !!window.DTStorage && typeof STORE === "object" && STORE !== null;
      return out;
    });
    assert.deepEqual(r["◎ 狙い通り達成"], { rating: "hit", pressed: ["hit"], label: "[◎ 狙い通り]" });
    assert.deepEqual(r["○ 概ね良好"], { rating: "good", pressed: ["good"], label: "[○ おおむね良好]" });
    assert.deepEqual(r["△ 要継続反復"], { rating: "again", pressed: ["again"], label: "[△ 次回も継続]" });
    assert.equal(r["読めない値"].rating, "");
    assert.deepEqual(r["読めない値"].pressed, []);
    assert.deepEqual(r.broken, { ok: false, reason: "broken" });
    assert.equal(r.dt, true, "DTStorage で読み書きする");
    assert.deepEqual(errors, []);
    await context.close();
  } finally {
    await browser.close();
    server.close();
  }
});

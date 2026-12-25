// PitchCount の多言語化（PitchCount/I18N.md）の各段階で、日本語版の画面が変わらないことを確かめる。
// main（変更の前）の PitchCount/index.html と、今の PitchCount を同じ保存データ・同じ時刻で開き、
// 4つのタブの画面・ページ全体の文・登板可否の共有の文・試合終了の共有の文・AI相談の文を並べ比べる。
// main の版のサーバーは、PitchCount/ の中のファイル（入口・app.css・app.js、のちの langs.js や言語別データ）を
// すべて main の版から出す。そうしないと、段階2・3で main の入口が今の版の app.js を読んでしまい、違いを見つけられない。
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import http from "node:http";
import { test } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const NOW = new Date("2026-05-03T03:00:00Z"); // 日本時間 2026-05-03（日）12:00
const TABS = ["board", "count", "history", "settings"];

function fixture(rule, cls) {
  const players = [
    { id: "p1", name: "先発", no: "1", cls },
    { id: "p2", name: "中継ぎ", no: "11", cls },
    { id: "p3", name: "抑え", no: "18", cls }
  ];
  const outings = [
    { id: "o1", pid: "p1", date: "2026-05-02", n: 55, opp: "ホークス", sid: "g0" },
    { id: "o2", pid: "p2", date: "2026-05-01", n: 30, opp: "ベアーズ" },
    { id: "o3", pid: "p2", date: "2026-05-02", n: 40, opp: "ホークス", sid: "g0" },
    { id: "o4", pid: "p3", date: "2026-04-28", n: 70, opp: "イーグルス" },
    { id: "o5", pid: "p1", date: "2026-05-03", n: 12, opp: "ライオンズ", sid: "g1" }
  ];
  return {
    v: 1, rule, custom: { day: "80", two: "", week: "200" }, players, outings,
    live: { id: "g1", date: "2026-05-03", opp: "ライオンズ", cur: "p1", hist: [] }
  };
}

const CASES = [
  ["gakudo", ""], ["gakudo", "low"], ["chu", ""], ["koko", ""], ["boys", ""],
  ["little", "major"], ["little", "minor"], ["little", "inter"], ["custom", ""], ["", ""]
];

async function capture(page, url, data) {
  await page.goto(url + "?fixture=" + encodeURIComponent(JSON.stringify(data)));
  await page.waitForSelector("#main nav.tabs, #main section");
  const out = { tabs: {}, share: null };
  for (const tab of TABS) {
    const button = page.locator(`[role="tab"][data-act="tab"][data-v="${tab}"]`);
    if (await button.count()) {
      await button.click();
      out.tabs[tab] = await page.locator("#main").innerHTML();
    }
  }
  out.body = await page.locator("body").innerText();
  const shareBoard = page.locator('[data-act="tab"][data-v="board"]');
  if (await shareBoard.count()) {
    await shareBoard.first().click();
    const share = page.locator('[data-act="shareBoard"]');
    if (await share.count()) {
      await share.click();
      out.share = await page.locator("#sheet textarea").inputValue();
      await page.locator('#sheet [data-act="close"]').click();
    }
  }
  // 最後に試合を終えて、試合終了の共有の文（gameText()）を比べる（状態が変わるので最後に行う）
  const countTab = page.locator('[role="tab"][data-act="tab"][data-v="count"]');
  if (await countTab.count()) {
    await countTab.click();
    const finish = page.locator('[data-act="finish"]');
    if (await finish.count()) {
      await finish.click();
      await page.locator('#sheet [data-act="yes"]').click();
      out.game = await page.locator("#sheet textarea").inputValue();
      await page.locator('#sheet [data-act="close"]').click();
    }
  }
  return out;
}

const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "application/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg"
};

// main の版の PitchCount/ の中のファイルを返す。main の版にないファイルは null（404 にする）
function baselineFile(baseRef, pathname) {
  let rel = decodeURIComponent(pathname.slice(1));
  if (rel.endsWith("/")) rel += "index.html";
  try {
    return execFileSync("git", ["show", `${baseRef}:${rel}`], { cwd: ROOT, maxBuffer: 64 * 1024 * 1024 });
  } catch {
    return null;
  }
}

test("PitchCount の日本語版の画面が、main の版と同じ", { timeout: 5 * 60 * 1000 }, async function () {
  const baseRef = process.env.GITHUB_REF === "refs/heads/main"
    ? "HEAD^"
    : `origin/${process.env.GITHUB_BASE_REF || "main"}`;
  const currentServer = await startServer(ROOT);
  const currentOrigin = `http://127.0.0.1:${currentServer.address().port}`;
  // PitchCount/ の中は main の版から出し、そのほか（shared/ など）は今の版から出す（共通部品の変更は、このテストの対象外）
  const baselineServer = http.createServer(async (req, res) => {
    try {
      const pathname = new URL(req.url, "http://localhost").pathname;
      if (pathname.startsWith("/PitchCount/")) {
        const body = baselineFile(baseRef, pathname);
        if (!body) {
          res.writeHead(404, { "cache-control": "no-store" });
          res.end("not in base");
          return;
        }
        const ext = (pathname.endsWith("/") ? ".html" : pathname.slice(pathname.lastIndexOf(".")));
        res.writeHead(200, { "content-type": TYPES[ext] || "application/octet-stream", "cache-control": "no-store" });
        res.end(body);
        return;
      }
      const upstream = await fetch(currentOrigin + req.url);
      res.writeHead(upstream.status, {
        "content-type": upstream.headers.get("content-type") || "application/octet-stream",
        "cache-control": "no-store"
      });
      res.end(Buffer.from(await upstream.arrayBuffer()));
    } catch (error) {
      res.writeHead(500);
      res.end(String(error));
    }
  });
  await new Promise(resolve => baselineServer.listen(0, "127.0.0.1", resolve));
  const baselineUrl = `http://127.0.0.1:${baselineServer.address().port}/PitchCount/`;
  const currentUrl = `${currentOrigin}/PitchCount/`;
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ timezoneId: "Asia/Tokyo", viewport: { width: 375, height: 844 }, serviceWorkers: "block" });
    await context.addInitScript(() => {
      const value = new URLSearchParams(location.search).get("fixture");
      if (value) localStorage.setItem("pitchcount-v1", value);
    });
    const errors = [];
    for (const [rule, cls] of CASES) {
      const before = await context.newPage();
      const after = await context.newPage();
      before.on("pageerror", error => errors.push(`base: ${error.message}`));
      after.on("pageerror", error => errors.push(`changed: ${error.message}`));
      await before.clock.install({ time: NOW });
      await after.clock.install({ time: NOW });
      const data = fixture(rule, cls);
      const [expected, actual] = await Promise.all([capture(before, baselineUrl, data), capture(after, currentUrl, data)]);
      assert.deepEqual(actual, expected, `PitchCount の画面が変わった（rule=${rule || "なし"} cls=${cls || "なし"}）`);
      await before.close();
      await after.close();
    }
    assert.deepEqual(errors, [], "ブラウザのエラー");
    await context.close();
  } finally {
    await browser.close();
    await new Promise(resolve => baselineServer.close(resolve));
    await new Promise(resolve => currentServer.close(resolve));
  }
});

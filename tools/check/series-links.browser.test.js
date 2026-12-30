// DugoutTools のページどうしのつながり：全アプリ（言語版・使い方ページも）→ 専用ページ、
// 専用ページ ⇔ 直下のページ。一方通行にならないことを確かめる。
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { test } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const { apps } = JSON.parse(readFileSync(ROOT + "apps.json", "utf8"));
const UPDATED = { ja: "更新日", en: "Updated", es: "Actualizado" };
const ONLY = { ja: "", en: " (Japanese only)", es: " (solo en japonés)" };

test("一方通行のページがない", async () => {
  const server = await startServer(ROOT);
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ viewport: { width: 375, height: 812 }, serviceWorkers: "block" });
    await context.route("**/*", r => r.request().url().startsWith(origin) ? r.continue() : r.abort());
    const page = await context.newPage();
    const urls = apps.filter(a => a.series === "dugouttools").flatMap(a => Object.entries(a.url));
    assert.ok(urls.length >= 8);
    for (const [lang, url] of urls) {
      for (const path of [url, url + "help.html"]) {
        if (path !== url && !existsSync(ROOT + path.slice(1))) continue;
        await page.goto(origin + path);
        const link = page.locator("#dt-series .dt-foot a.dt-home");
        await link.waitFor({ state: "attached" });
        if (path === url) { // 本体のページには、その言語で更新日が出る
          const day = await page.locator("#dt-series").getAttribute("data-updated");
          assert.equal(await page.locator("#dt-series .dt-updated").textContent(), `${UPDATED[lang]} ${day}`, path);
        }
        assert.equal(await link.count(), 1, path);
        const got = await link.evaluate(a => ({ href: a.getAttribute("href"), target: a.target, rel: a.rel, line: a.parentElement.textContent, h: a.getBoundingClientRect().height }));
        assert.equal(got.href, "/DugoutTools/", path);
        assert.equal(got.target, "_blank", path);
        assert.equal(got.rel, "noopener", path);
        assert.ok(got.line.endsWith(" · DugoutTools" + ONLY[lang]), `${path}：${got.line}`);
        assert.ok(got.h === 0 || got.h >= 44, `${path}：高さ ${got.h}`); // 0 は、設定の中など今は見えていない所
      }
    }
    for (const [from, to] of [["/", "/DugoutTools/"], ["/DugoutTools/", "/#h-other"]]) {
      await page.goto(origin + from);
      assert.equal(await page.locator("a.dt-home").count(), 0, from); // 自分自身・同じ内容のページへは出さない
      await page.click(`.about-links a[href="${to}"]`);
      await page.waitForURL(origin + to);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), to);
      if (to.includes("#")) assert.ok(await page.locator(to.slice(1)).isVisible(), to);
    }
  } finally { await browser.close(); await new Promise(r => server.close(r)); }
});

test("言語版どうしが、アプリの画面と使い方ページの両方でつながっている", async () => {
  const server = await startServer(ROOT);
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ viewport: { width: 375, height: 812 }, serviceWorkers: "block" });
    await context.route("**/*", r => r.request().url().startsWith(origin) ? r.continue() : r.abort());
    const page = await context.newPage();
    const multi = apps.filter(a => a.series === "dugouttools" && Object.keys(a.url).length > 1);
    assert.ok(multi.length >= 4);
    for (const app of multi) for (const [lang, url] of Object.entries(app.url)) for (const path of [url, url + "help.html"]) {
      await page.goto(origin + path);
      await page.locator("#dt-series .dt-foot, .dt-foot").first().waitFor({ state: "attached" });
      // PitchCount は設定の中にある（pitchcount.*.browser.test.js も見る）
      if (app.id === "pitchcount" && path === url) await page.click('[role="tab"][data-act="tab"][data-v="settings"]');
      const paths = await page.evaluate(() => [...document.querySelectorAll("a[href]")].filter(a => !a.closest("#dt-series")).map(a => ({ p: new URL(a.href).pathname, t: a.textContent.trim(), h: a.getBoundingClientRect().height })));
      for (const [other, to] of Object.entries(app.url)) {
        if (other === lang) continue;
        const hit = paths.filter(x => (x.p === to || x.p === to + "help.html") && x.t === { ja: "日本語", en: "English", es: "Español" }[other]);
        assert.ok(hit.length >= 1, `${path} → ${other} がない`);
      }
      // 使い方ページから戻るアドレスは ./ にそろえる
      assert.ok(!paths.some(x => x.p.endsWith("/index.html")), `${path} に index.html へのリンクがある`);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${path} が横にはみ出す`);
    }
  } finally { await browser.close(); await new Promise(r => server.close(r)); }
});

// DugoutTools のページどうしのつながり：全アプリ（言語版・使い方ページも）→ 専用ページ、
// 専用ページ ⇔ 直下のページ。一方通行にならないことを確かめる。
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { test } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const { apps } = JSON.parse(readFileSync(ROOT + "apps.json", "utf8"));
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

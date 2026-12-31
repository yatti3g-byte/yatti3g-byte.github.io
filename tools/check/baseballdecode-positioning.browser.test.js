// BaseballDecode のカードに出る「条件ごとの立ち位置」（判断の表 data/positioning.js）
// - 根拠にしている語のカードに、その行がすべて出る。根拠にしていない語には出ない
// - 英語版・スペイン語版には出ない（表は日本語だけ。DUGOUTTOOLS.md §13）
// - 表が読めなくても、カードはエラーなく開く
// - 375px で横にはみ出さない（明るい画面・暗い画面）
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { test } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";

const require = createRequire(import.meta.url);
const ROOT = path.resolve(process.cwd(), "../..");
globalThis.window = globalThis;
require(path.join(ROOT, "BaseballDecode/data/positioning.js"));
const { rows } = globalThis.BD_POSITIONING;

async function open(browser, origin, url, options = {}) {
  const context = await browser.newContext({ viewport: { width: 375, height: 812 }, reducedMotion: "reduce", colorScheme: options.colorScheme || "light" });
  const errors = [];
  await context.route("**/*", route => {
    const u = route.request().url();
    if (options.noTable && u.endsWith("/BaseballDecode/data/positioning.js")) return route.fulfill({ status: 404, body: "" });
    return u.startsWith(origin) ? route.continue() : route.abort();
  });
  const page = await context.newPage();
  page.on("pageerror", e => errors.push(e.message));
  await page.goto(origin + url);
  await page.waitForSelector("#detail-modal:not(.hidden)");
  return { page, errors, context };
}
const shown = page => page.$$eval("#modal-positioning-section:not(.hidden) details summary b", els => els.map(e => e.textContent));

test("条件ごとの立ち位置", async () => {
  const server = await startServer(ROOT);
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch();
  try {
    for (const term of ["pos-008", "pos-003", "tac-007"]) {
      const { page, errors, context } = await open(browser, origin, `/BaseballDecode/#${term}`);
      const want = rows.filter(r => r.terms.includes(term)).map(r => r.name);
      assert.deepEqual(await shown(page), want, term);
      assert.deepEqual(errors, [], term);
      await context.close();
    }
    {
      const { page, context } = await open(browser, origin, "/BaseballDecode/#bat-001");
      assert.deepEqual(await shown(page), []);
      // 関係する語へ移ると出て、関係しない語へもどると消える
      await page.evaluate(() => openDetailModal("pos-002"));
      assert.ok((await shown(page)).length > 0);
      await page.evaluate(() => openDetailModal("bat-001"));
      assert.deepEqual(await shown(page), []);
      await context.close();
    }
    for (const lang of ["en", "es"]) {
      const { page, errors, context } = await open(browser, origin, `/BaseballDecode/${lang}/#pos-008`);
      assert.deepEqual(await shown(page), [], lang);
      assert.deepEqual(errors, [], lang);
      await context.close();
    }
    {
      const { page, errors, context } = await open(browser, origin, "/BaseballDecode/#pos-008", { noTable: true });
      assert.deepEqual(await shown(page), []);
      assert.deepEqual(errors, []);
      await context.close();
    }
    for (const colorScheme of ["light", "dark"]) {
      const { page, context } = await open(browser, origin, "/BaseballDecode/#pos-009", { colorScheme });
      await page.click("#modal-positioning-section details summary");
      const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      assert.ok(over <= 0, `${colorScheme}：${over}px はみ出し`);
      await context.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
});

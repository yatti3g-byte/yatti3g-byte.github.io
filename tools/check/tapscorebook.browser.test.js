// TapScorebook の画面（Issue #225）
// - すべてのプレーが #id で開き、題名・記号・図が出る（明るい画面・暗い画面、375px ではみ出さない、エラーなし）
// - 書き方（早稲田式・慶應式）とお気に入りが、開き直しても残る
// - よく使う言葉で探せる
// - shared の部品がなくても動く
import assert from "node:assert/strict";
import path from "node:path";
import { test, before, after } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";

let server, browser, origin, url;
before(async () => {
  server = await startServer(path.resolve(process.cwd(), "../.."));
  browser = await chromium.launch();
  origin = `http://127.0.0.1:${server.address().port}`;
  url = `${origin}/TapScorebook/`;
});
after(async () => { await browser.close(); await new Promise(r => server.close(r)); });

async function open({ width = 375, dark = false, block, hash = "" } = {}) {
  const context = await browser.newContext({ viewport: { width, height: 800 }, colorScheme: dark ? "dark" : "light", reducedMotion: "reduce" });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("request", r => { if (!r.url().startsWith(origin)) errors.push("外への通信 " + r.url()); });
  if (block) await page.route(block, r => r.abort());
  await page.goto(url + hash);
  return { page, errors, close: () => context.close() };
}
const fits = async (page, at) => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), at + " が横にはみ出す");

for (const dark of [false, true]) {
  test(`すべてのプレーが #id で開く（375px${dark ? "・暗い画面" : ""}）`, async () => {
    const { page, errors, close } = await open({ dark });
    const plays = await page.evaluate(() => TSB_DATA.plays.map(p => ({ id: p.id, name: p.name })));
    assert.equal(await page.locator("#cardList [data-id]").count(), plays.length);
    await fits(page, "一覧");
    for (const p of plays) {
      await page.goto(`${url}#${p.id}`);
      await page.locator("#modalBackdrop.open").waitFor();
      assert.equal(await page.locator("#modalTitle").innerText(), p.name, p.id);
      assert.ok((await page.locator("#modalSymbol").innerText()).trim(), `${p.id} の記号`);
      assert.ok(await page.locator("#modalDiagram svg").count(), `${p.id} の図`);
      const text = await page.locator("#modalSheet").innerText();
      for (const bad of ["undefined", "NaN", "null"]) assert.ok(!text.includes(bad), `${p.id} に ${bad}`);
      await fits(page, p.id);
    }
    assert.deepEqual(errors, []);
    await close();
  });
}

test("書き方とお気に入りが、開き直しても残る", async () => {
  const { page, close } = await open();
  await page.locator('.style-btn[data-style="keio"]').first().click();
  await page.locator('#cardList .fav-btn[data-fav-id="stolen-base"]').click();
  await page.reload();
  assert.equal(await page.locator('.style-btn[data-style="keio"]').first().getAttribute("aria-pressed"), "true");
  assert.equal(await page.locator('#cardList .fav-btn[data-fav-id="stolen-base"]').getAttribute("aria-pressed"), "true");
  assert.match(await page.locator('#cardList [data-id="fly-out"] .card-sym').innerText(), /F7/);
  await close();
});

test("よく使う言葉で探せる", async () => {
  const { page, close } = await open();
  for (const [word, id] of [["振り逃げ", "dropped-third-strike"], ["盗塁", "stolen-base"], ["ゲッツー", "double-play"], ["タッチアップ", "sacrifice-fly"]]) {
    await page.fill("#searchInput", word);
    await page.waitForTimeout(300);
    assert.ok(await page.locator(`#cardList [data-id="${id}"]`).count(), `${word} → ${id}`);
  }
  await close();
});

test("PlayRead の場面へつながる（場面のデータが読めないときは出さない）", async () => {
  {
    const { page, errors, close } = await open({ hash: "#rundown-out" });
    await page.locator("#modalBackdrop.open").waitFor();
    assert.equal(await page.locator('#modalPlayReadLinks a[href="/PlayRead/#coach/run-004"]').count(), 1);
    await page.goto(url + "#position-swap");
    await page.locator("#modalBackdrop.open").waitFor();
    assert.equal(await page.locator("#modalPlayReadBox").isHidden(), true);
    assert.deepEqual(errors, []);
    await close();
  }
  {
    const { page, close } = await open({ block: "**/PlayRead/data/scenes.js", hash: "#double-play" });
    await page.locator("#modalBackdrop.open").waitFor();
    assert.equal(await page.locator("#modalPlayReadBox").isHidden(), true);
    assert.ok(await page.locator("#modalTitle").innerText());
    await close();
  }
});

test("shared の部品がなくても動く", async () => {
  const { page, close } = await open({ block: "**/shared/*.js", hash: "#wp-vs-pb" });
  await page.locator("#modalBackdrop.open").waitFor();
  assert.ok(await page.locator("#modalTitle").innerText());
  await close();
});

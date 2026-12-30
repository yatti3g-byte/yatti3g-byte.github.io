// PlayRead の画面：全場面の回答・再挑戦・保存・記録の削除・横はみ出し・エラー
import assert from "node:assert/strict";
import path from "node:path";
import { test, before, after } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";

const KEY = "playread-answers";
let server, browser, url;
before(async () => {
  server = await startServer(path.resolve(process.cwd(), "../.."));
  browser = await chromium.launch();
  url = `http://127.0.0.1:${server.address().port}/PlayRead/`;
});
after(async () => { await browser.close(); await new Promise(r => server.close(r)); });

async function open({ width = 375, dark = false, init, block } = {}) {
  const context = await browser.newContext({ viewport: { width, height: 800 }, colorScheme: dark ? "dark" : "light" });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => { if (m.type() === "error" && !block) errors.push(m.text()); });
  page.on("request", r => { if (!r.url().startsWith(url.replace("/PlayRead/", ""))) errors.push("外への通信 " + r.url()); });
  if (block) await page.route(block, r => r.abort());
  if (init) await page.addInitScript(init);
  await page.goto(url);
  return { page, errors, close: () => context.close() };
}
const saved = page => page.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY);

for (const [width, dark] of [[375, false], [375, true], [1280, false]]) {
  test(`全場面の全部の答えを選べる（${width}px${dark ? "・暗い画面" : ""}）`, async () => {
    const { page, errors, close } = await open({ width, dark });
    const list = await page.evaluate(() => PR_DATA.scenes.map(s => ({ id: s.id, choices: s.choices.map(c => c.id), use: s.use, even: !!s.even })));
    const fits = async at => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), at + " が横にはみ出す");
    await fits("一覧");
    for (const s of list) {
      await page.click(`a.scene[href="#${s.id}"]`);
      for (const c of s.choices) {
        await fits(s.id);
        await page.click(`[data-choice="${c}"]`);
        await page.locator(".rate").first().waitFor();
        await page.evaluate(() => document.querySelectorAll("details").forEach(d => { d.open = true; }));
        await fits(`${s.id} ${c}`);
        const text = await page.locator("#app").innerText();
        for (const bad of ["undefined", "NaN", "null"]) assert.ok(!text.includes(bad), `${s.id} ${c} に ${bad}`);
        assert.equal(await page.locator("#border").count(), s.even ? 1 : 0, s.id);
        if (s.use === "none") assert.doesNotMatch(text, /\d\.\d\d点/);
        assert.equal((await saved(page)).answers[s.id], c);
        assert.equal(await page.evaluate(() => document.activeElement.tagName), "H1");
        const small = await page.evaluate(() => [...document.querySelectorAll("#app button, #app a.btn, #app summary")].filter(b => b.getBoundingClientRect().height < 44).length);
        assert.equal(small, 0, `${s.id} ${c}：44px より小さいボタン`);
        await page.click('[data-act="again"]');
      }
      await page.click('a.btn[href="#"]');
      await page.locator("a.scene").first().waitFor();
    }
    assert.match(await page.locator("#app").innerText(), /答えた場面：9 \/ 9/);
    // 紹介の文は、場面の一覧だけに出す
    assert.equal(await page.locator("#about").isVisible(), true);
    await page.click('a[href="#def-001"]'); await page.waitForFunction(() => document.querySelector("#about").hidden);
    await page.goBack(); await page.locator("#about").waitFor({ state: "visible" });
    assert.deepEqual(Object.keys((await saved(page))).sort(), ["answers", "v"]);
    assert.deepEqual(errors, []);
    await close();
  });
}

test("計算した目安と境目を画面に出す", async () => {
  const { page, close } = await open();
  await page.goto(url + "#run-003");
  await page.click('[data-choice="go"]');
  const t = await page.locator("#app").innerText();
  assert.match(t, /0\.83点 → 1\.07点/);
  assert.match(t, /10回のうち約7回（約71%）/);
  await page.goto(url + "#def-003");
  await page.click('[data-choice="home"]');
  assert.match(await page.locator("#border").innerText(), /10回のうち約3回（約31%）/);
  await close();
});

test("開き直しても記録が残り、確かめてから消せる", async () => {
  const { page, close } = await open();
  await page.goto(url + "#def-001");
  await page.click('[data-choice="first"]');
  await page.goto(url + "#");
  await page.reload();
  assert.match(await page.locator('a[href="#def-001"]').innerText(), /前に選んだ答え：一塁へ投げて/);
  await page.click('[data-act="erase"]');
  await page.click('[data-act="erase-no"]');
  assert.ok(await saved(page));
  await page.click('[data-act="erase"]');
  await page.click('[data-act="erase-yes"]');
  assert.equal(await saved(page), null);
  assert.match(await page.locator("#notice").innerText(), /消しました/);
  await close();
});

test("読めない記録は上書きせずに知らせる", async () => {
  const { page, close } = await open({ init: `if(!sessionStorage.x){sessionStorage.x=1;localStorage.setItem("${KEY}","{こわれた")}` });
  assert.ok(await page.locator("#notice").isVisible());
  await page.goto(url + "#def-001");
  await page.click('[data-choice="first"]');
  assert.equal(await page.evaluate(k => localStorage.getItem(k), KEY), "{こわれた");
  await close();
});

test("保存できないときは画面で知らせ、練習は続けられる", async () => {
  const { page, close } = await open({ init: 'Storage.prototype.setItem=function(){throw new Error("full")}' });
  await page.goto(url + "#def-001");
  await page.click('[data-choice="first"]');
  assert.match(await page.locator("#notice").innerText(), /保存できませんでした/);
  assert.ok(await page.locator(".rate").first().isVisible());
  await close();
});

test("shared の部品がなくても動く", async () => {
  const { page, close } = await open({ block: "**/shared/*.js" });
  await page.goto(url + "#def-001");
  await page.click('[data-choice="first"]');
  assert.ok(await page.locator(".rate").first().isVisible());
  await close();
});

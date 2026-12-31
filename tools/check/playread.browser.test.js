// PlayRead の画面：選手（全場面・全ポジションの回答・保存）、指導者（起きたことの一覧・立ち位置の切りかえ）、
// 前の版の記録の読みかえ・記録の削除・横はみ出し・エラー・表や shared の部品がないとき
import assert from "node:assert/strict";
import path from "node:path";
import { test, before, after } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";

const KEY = "playread-answers";
let server, browser, origin, url;
before(async () => {
  server = await startServer(path.resolve(process.cwd(), "../.."));
  browser = await chromium.launch();
  origin = `http://127.0.0.1:${server.address().port}`;
  url = `${origin}/PlayRead/`;
});
after(async () => { await browser.close(); await new Promise(r => server.close(r)); });

async function open({ width = 375, dark = false, init, block } = {}) {
  const context = await browser.newContext({ viewport: { width, height: 800 }, colorScheme: dark ? "dark" : "light" });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => { if (m.type() === "error" && !block) errors.push(m.text()); });
  page.on("request", r => { if (!r.url().startsWith(origin)) errors.push("外への通信 " + r.url()); });
  if (block) await page.route(block, r => r.abort());
  if (init) await page.addInitScript(init);
  await page.goto(url);
  return { page, errors, close: () => context.close() };
}
const saved = page => page.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY);
const fits = async (page, at) => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), at + " が横にはみ出す");
const small = page => page.evaluate(() => [...document.querySelectorAll("#app button, #app a.btn, #app summary, .mode a")].filter(b => b.getBoundingClientRect().height < 44).length);

for (const [width, dark] of [[375, false], [375, true], [1280, false]]) {
  test(`選手：全場面・全ポジションを答えられる（${width}px${dark ? "・暗い画面" : ""}）`, async () => {
    const { page, errors, close } = await open({ width, dark });
    const list = await page.evaluate(() => PR_DATA.scenes.map(s => ({ id: s.id, order: s.order, who: s.who })));
    await fits(page, "一覧");
    let total = 0;
    for (const s of list) {
      await page.click(`a.scene[href="#${s.id}"]`);
      await page.locator("[data-pos]").first().waitFor();
      for (const p of s.order) {
        const w = s.who[p], wrong = w.choices.find(c => c[0] !== w.answer)[0];
        // まちがえたら「おしい」、もう一度で正解
        await page.click(`[data-pos="${p}"]`);
        await page.click(`[data-choice="${wrong}"]`);
        assert.match(await page.locator("#verdict").innerText(), /おしい/, `${s.id} ${p}`);
        assert.equal(await page.evaluate(() => document.activeElement.id), "verdict");
        assert.equal((await saved(page)).answers[`${s.id}/${p}`], wrong);
        await page.click('[data-act="again"]');
        await page.click(`[data-choice="${w.answer}"]`);
        assert.match(await page.locator("#verdict").innerText(), /正解/, `${s.id} ${p}`);
        assert.equal((await saved(page)).answers[`${s.id}/${p}`], w.answer);
        await page.evaluate(() => document.querySelectorAll("details").forEach(d => { d.open = true; }));
        await fits(page, `${s.id} ${p}`);
        const text = await page.locator("#app").innerText();
        for (const bad of ["undefined", "NaN", "null"]) assert.ok(!text.includes(bad), `${s.id} ${p} に ${bad}`);
        assert.equal(await small(page), 0, `${s.id} ${p}：44px より小さいボタン`);
        total++;
      }
      await page.click('a.btn[href="#"]');
      await page.locator("a.scene").first().waitFor();
    }
    assert.match(await page.locator("#app").innerText(), new RegExp(`答えたポジション：${total} / ${total}`));
    assert.deepEqual(Object.keys(await saved(page)).sort(), ["answers", "v"]);
    assert.equal((await saved(page)).v, 2);
    // 紹介の文は、一覧だけに出す
    assert.equal(await page.locator("#about").isVisible(), true);
    await page.click('a[href="#def-001"]'); await page.waitForFunction(() => document.querySelector("#about").hidden);
    assert.deepEqual(errors, []);
    await close();
  });
}

test("指導者：起きたことから探し、アウトと試合の状況で立ち位置が変わる", async () => {
  for (const dark of [false, true]) {
    const { page, errors, close } = await open({ dark });
    await page.click('.mode a[href="#coach"]');
    await page.locator("h1", { hasText: "起きたことで探す" }).waitFor();
    const events = await page.evaluate(() => PR_DATA.events.map(e => e.name));
    const text = await page.locator("#app").innerText();
    for (const e of events) assert.ok(text.includes(e), e);
    assert.ok(!text.includes("まだ場面がありません"));
    const ids = await page.evaluate(() => PR_DATA.scenes.map(s => s.id));
    for (const id of ids) {
      await page.goto(`${url}#coach/${id}`);
      await page.locator("h1").waitFor();
      const pre = await page.evaluate(i => PR_DATA.scenes.find(s => s.id === i).pre !== false, id);
      if (pre) {
        for (const outs of [0, 1, 2]) for (const late of [false, true]) {
          await page.click(`[data-outs="${outs}"]`); await page.click(`[data-late="${late}"]`);
          const want = await page.evaluate(([i, o, l]) => PR_PLAY.preRow(PR_DATA.scenes.find(s => s.id === i).runners, o, l).name, [id, outs, late]);
          assert.equal(await page.locator("#pre-name").innerText(), "→ " + want, `${id} ${outs} ${late}`);
          await fits(page, `${id} ${outs} ${late}`);
        }
        assert.equal(await page.evaluate(() => document.activeElement.dataset.late), "true");   // 押したボタンにフォーカスが残る
      }
      const t = await page.locator("#app").innerText();
      for (const bad of ["undefined", "NaN", "null", "まだ表にありません"]) assert.ok(!t.includes(bad), `${id} に ${bad}`);
      assert.equal(await small(page), 0, `${id}：44px より小さいボタン`);
    }
    // 終盤と決めた場面は、はじめから終盤
    await page.goto(`${url}#coach/def-003`);
    assert.equal(await page.locator('[data-late="true"]').getAttribute("aria-pressed"), "true");
    assert.match(await page.locator("#pre-name").innerText(), /前進守備/);
    assert.deepEqual(errors, []);
    await close();
  }
});

test("前の版の記録を読みかえて、答えた印を出す", async () => {
  const { page, close } = await open({ init: `if(!sessionStorage.x){sessionStorage.x=1;localStorage.setItem("${KEY}",JSON.stringify({v:1,answers:{"def-001":"double","run-002":"go"}}))}` });
  assert.match(await page.locator('a[href="#def-001"]').innerText(), /答えた人：1 \/ 5/);
  await page.click('a[href="#run-002"]');
  assert.match(await page.locator('[data-pos="R3"]').innerText(), /△/);   // 前の答え（走る）は、今の答えとちがう
  await page.click('[data-pos="R3"]');
  await page.click('[data-choice="stay"]');
  assert.deepEqual((await saved(page)).answers, { "def-001/SS": "double", "run-002/R3": "stay" });
  await close();
});

test("開き直しても記録が残り、確かめてから消せる", async () => {
  const { page, close } = await open();
  await page.goto(url + "#def-001");
  await page.click('[data-pos="SS"]');
  await page.click('[data-choice="first"]');
  await page.goto(url + "#");
  await page.reload();
  assert.match(await page.locator('a[href="#def-001"]').innerText(), /答えた人：1/);
  await page.click('[data-act="erase"]');
  await page.click('[data-act="erase-no"]');
  assert.ok(await saved(page));
  await page.click('[data-act="erase"]');
  await page.click('[data-act="erase-yes"]');
  assert.equal(await saved(page), null);
  assert.match(await page.locator("#notice").innerText(), /消しました/);
  // 答えのあとに、スコアの書き方（TapScorebook）へのリンク
  await page.goto(url + "#def-001");
  await page.click('[data-pos="SS"]');
  await page.click('[data-choice="double"]');
  assert.equal(await page.locator('a[href="/TapScorebook/#double-play"]').count(), 1);
  await close();
});

test("読めない記録は上書きせずに知らせる", async () => {
  const { page, close } = await open({ init: `if(!sessionStorage.x){sessionStorage.x=1;localStorage.setItem("${KEY}","{こわれた")}` });
  assert.ok(await page.locator("#notice").isVisible());
  await page.goto(url + "#def-001");
  await page.click('[data-pos="SS"]');
  await page.click('[data-choice="first"]');
  assert.equal(await page.evaluate(k => localStorage.getItem(k), KEY), "{こわれた");
  await close();
});

test("保存できないときは画面で知らせ、練習は続けられる", async () => {
  const { page, close } = await open({ init: 'Storage.prototype.setItem=function(){throw new Error("full")}' });
  await page.goto(url + "#def-001");
  await page.click('[data-pos="SS"]');
  await page.click('[data-choice="first"]');
  assert.match(await page.locator("#notice").innerText(), /保存できませんでした/);
  assert.ok(await page.locator("#verdict").isVisible());
  await close();
});

test("shared の部品や判断の表がなくても動く", async () => {
  {
    const { page, close } = await open({ block: "**/shared/*.js" });
    await page.goto(url + "#def-001");
    await page.click('[data-pos="SS"]');
    await page.click('[data-choice="first"]');
    assert.ok(await page.locator("#verdict").isVisible());
    await close();
  }
  {
    const { page, errors, close } = await open({ block: "**/BaseballDecode/data/positioning.js" });
    await page.goto(url + "#coach/def-006");
    assert.match(await page.locator("#pre").innerText(), /読みこめませんでした/);
    assert.ok(await page.locator(".all").isVisible());
    assert.deepEqual(errors.filter(e => !/positioning/.test(e)), []);
    await close();
  }
});

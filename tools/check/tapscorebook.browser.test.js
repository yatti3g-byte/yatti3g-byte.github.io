// TapScorebook の画面（Issue #225）
// - すべてのプレーが #id で開き、題名・記号・図が出る（明るい画面・暗い画面、375px ではみ出さない、エラーなし）
// - お気に入りが開き直しても残る。前の版で慶應式を選んでいても、早稲田式で出る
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

test("お気に入りが開き直しても残り、前の版の慶應式の設定があっても早稲田式で出る", async () => {
  const { page, close } = await open();
  await page.evaluate(() => localStorage.setItem("tapscorebook_style", JSON.stringify("keio")));
  await page.locator('#cardList .fav-btn[data-fav-id="stolen-base"]').click();
  await page.reload();
  assert.equal(await page.locator('#cardList .fav-btn[data-fav-id="stolen-base"]').getAttribute("aria-pressed"), "true");
  assert.equal(await page.locator('#cardList [data-id="stolen-base"] .card-sym').innerText(), "S");
  assert.equal(await page.locator(".style-btn").count(), 0);
  assert.ok(!(await page.locator("body").innerText()).includes("慶應"));
  // 前の版の設定は消さない（使わないだけ）
  assert.equal(await page.evaluate(() => localStorage.getItem("tapscorebook_style")), '"keio"');
  await close();
});

test("早稲田式のフライの印は、守備番号の上に描く", async () => {
  const { page, close } = await open({ hash: "#fly-out" });
  await page.locator("#modalBackdrop.open").waitFor();
  for (const sel of ["#modalSymbol", '#cardList [data-id="fly-out"] .card-sym']) {
    const box = page.locator(sel);
    assert.equal(await box.locator(".sym-fly").count(), 1, sel);
    assert.ok(!(await box.evaluate(e => e.textContent)).includes("⌒"), sel + " に ⌒ の文字が横に出ている");
    // 弧（::before）が数字より上にある
    const [arcBottom, digitTop] = await box.locator(".sym-fly").evaluate(e => {
      const r = e.getBoundingClientRect(), b = getComputedStyle(e, "::before");
      return [r.top + parseFloat(b.top) + parseFloat(b.height), r.top + parseFloat(getComputedStyle(e).paddingTop)];
    });
    assert.ok(arcBottom <= digitTop + 1, `${sel}：弧が数字の上にない`);
  }
  assert.equal(await page.locator("#modalDiagram .dg-arc").count(), 1);
  assert.ok(!(await page.locator("#modalDiagram svg").innerHTML()).includes("⌒"));
  assert.match(await page.locator("#modalDiagram svg").getAttribute("aria-label"), /7（上にフライの印）/);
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

test("投手交代のカードから PitchCount へ進める", async () => {
  const { page, close } = await open({ hash: "#pitcher-change" });
  await page.locator("#modalBackdrop.open").waitFor();
  assert.equal(await page.locator('#modalAppsLinks a[href="/PitchCount/"]').count(), 1);
  await page.goto(url + "#fly-out");
  await page.locator("#modalBackdrop.open").waitFor();
  assert.equal(await page.locator("#modalAppsBox").isHidden(), true);
  await close();
});

test("shared の部品がなくても動く", async () => {
  const { page, close } = await open({ block: "**/shared/*.js", hash: "#wp-vs-pb" });
  await page.locator("#modalBackdrop.open").waitFor();
  assert.ok(await page.locator("#modalTitle").innerText());
  await close();
});

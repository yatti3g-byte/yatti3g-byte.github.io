// ポップアップの閉じ方（DUGOUTTOOLS.md §4、shared/popup.v1.js）：✕・外側・戻る・Esc
import assert from "node:assert/strict";
import path from "node:path";
import { test, before, after } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";

let server, browser, origin;
before(async () => {
  server = await startServer(path.resolve(process.cwd(), "../.."));
  browser = await chromium.launch();
  origin = `http://127.0.0.1:${server.address().port}`;
});
after(async () => { await browser.close(); await new Promise(r => server.close(r)); });

const FROM = "/DugoutTools/"; // ポップアップを閉じたあと、もう一度戻ると帰るページ
const tab = v => p => p.click(`[role="tab"][data-v="${v}"]`);
// view：見る・選ぶ（外側でも閉じる）／ form：入力・確認（外側では閉じない）
const POPUPS = [
  { name: "PitchCount 登板を足す", url: "/PitchCount/", el: "#sheet", kind: "form", close: '#sheet [data-act="close"]',
    prep: async p => { await addPlayer(p); await tab("history")(p); }, open: p => p.click('[data-act="addo"]') },
  { name: "PitchCount 共有の文", url: "/PitchCount/", el: "#sheet", kind: "view", close: "#sheet .xclose",
    prep: async p => { await addPlayer(p); await tab("board")(p); }, open: p => p.click('[data-act="shareBoard"]') },
  { name: "TapScorebook カード", url: "/TapScorebook/", el: "#modalBackdrop", kind: "view", close: "#closeModalBtn", open: p => p.locator("#cardList [data-id]").nth(2).click() },
  { name: "TapScorebook 絞り込み", url: "/TapScorebook/", el: "#filterSheet", kind: "view", close: "#filterSheet [data-close-sheet]", open: p => p.click("#filterBarBtn") },
  { name: "TapScorebook 守備番号", url: "/TapScorebook/", el: "#posSheet", kind: "view", close: "#posSheet [data-close-sheet]", open: p => p.click("#posBarBtn") },
  { name: "CoachSync サンプル", url: "/CoachSync/", el: "#sample-modal", kind: "view", close: "#sample-modal .cs-x", open: p => p.evaluate(() => openSampleModal()) },
  { name: "CoachSync シート", url: "/CoachSync/", el: "#briefing-modal", kind: "view", close: "#briefing-modal .cs-x", open: p => p.evaluate(() => openBriefingModal()) },
  { name: "CoachSync 保存した計画", url: "/CoachSync/", el: "#saved-modal", kind: "view", close: "#saved-modal .cs-x", open: p => p.evaluate(() => openSavedPlansModal()) },
  { name: "CoachSync AI相談", url: "/CoachSync/", el: "#ai-modal", kind: "form", close: "#ai-modal .cs-x", open: p => p.evaluate(() => openAiModal()) },
  { name: "CoachSync 確認", url: "/CoachSync/", el: "#confirm-modal", kind: "form", close: "#confirm-cancel", open: p => p.evaluate(() => openConfirm({ title: "確認", body: "本文", ok: "消す", onOk() { window.ran = true; } })) },
  { name: "TapScore 新しい試合", url: "/TapScore/", el: "#sheet", kind: "form", close: '#sheet [data-act="sheet-close"]', open: p => p.evaluate(() => { ui.ng = { team: "" }; openSheet("new"); }) },
  { name: "TapScore 案内の一覧", url: "/TapScore/", el: "#sheet", kind: "view", close: "#sheet .xclose", open: p => p.evaluate(() => acts.tours()), wait: 450 },
  { name: "TapScore 案内", url: "/TapScore/", el: "#tour", kind: "form", close: '#tour [data-tour="end"]', open: p => p.evaluate(() => tourStart("view")) },
  { name: "PitchCount 案内", url: "/PitchCount/", el: "#tour", kind: "form", close: '#tour [data-act="tend"]',
    prep: p => p.click('[data-act="rule"][data-v="gakudo"]'), open: p => p.evaluate(() => tourStart()) },
  { name: "BaseballDecode 収録の予定", url: "/BaseballDecode/", el: "#progress-modal", kind: "view", close: "#progress-close-btn", open: p => p.evaluate(() => openProgressModal()) },
  { name: "ShotFind 案内", url: "/ShotFind/", el: "#tour", kind: "form", close: "#tourEnd", open: p => p.click("#tourBtn") },
  { name: "ShotFind 写真の拡大", url: "/ShotFind/", el: "#viewer", kind: "form", label: true, close: "#vClose", prep: shotSample, open: p => p.evaluate(() => document.querySelector("#grid .ph-card img").click()) },
  ...["form-note", "form-note-en", "form-note-es"].flatMap(d => [
    { name: d + " 画像", url: `/${d}/`, el: "#snapbox", kind: "view", close: "#snapclose", open: p => p.evaluate(() => { document.querySelector("#aipanel").hidden = true; document.querySelector("#snapbox").hidden = false; }) },
    { name: d + " AI相談", url: `/${d}/`, el: "#snapbox", kind: "form", close: "#snapclose", open: p => p.evaluate(() => { document.querySelector("#aipanel").hidden = false; document.querySelector("#snapbox").hidden = false; }) },
    { name: d + " 案内", url: `/${d}/`, el: "#tutcard", kind: "form", close: "#tutskip", open: p => p.click("#tutbtn") }
  ])
];
// ShotFind：案内のサンプルの写真を出したまま、案内だけを消す
async function shotSample(p) {
  await p.click("#tourBtn");
  for (let i = 0; i < 4; i++) await p.click("#tourNext");
  await p.evaluate(() => { document.querySelector("#tour").hidden = true; });
  await p.waitForTimeout(200);
}
// 名簿と登板の見本を入れる（案内はすぐ終える）
async function addPlayer(p) {
  await p.click('[data-act="rule"][data-v="gakudo"]');
  await p.click('[data-act="tour"]');
  await p.keyboard.press("Escape");
}

async function start(url, { block } = {}) {
  const context = await browser.newContext({ viewport: { width: 375, height: 700 }, serviceWorkers: "block" });
  await context.route("**/*", r => {
    const u = r.request().url();
    return !u.startsWith(origin) || (block && u.includes(block)) ? r.abort() : r.continue();
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.goto(origin + FROM);
  await page.goto(origin + url);
  return { page, errors, close: () => context.close() };
}
const isOpen = (page, sel) => page.evaluate(s => {
  const e = document.querySelector(s); if (!e) return false;
  const c = getComputedStyle(e);
  return !e.hidden && c.display !== "none" && c.visibility !== "hidden" && c.pointerEvents !== "none" && !e.classList.contains("hidden");
}, sel);
const waitOpen = (page, sel, want, msg) => page.waitForTimeout(250).then(async () => assert.equal(await isOpen(page, sel), want, msg));
const back = page => page.evaluate(() => history.back());

for (const t of POPUPS) {
  test(`${t.name}：${t.kind === "view" ? "✕・外側・戻る・Esc で閉じる" : "やめる・戻る・Esc で閉じ、外側では閉じない"}`, async () => {
    const { page, errors, close } = await start(t.url);
    if (t.prep) await t.prep(page);
    const before = page.url();
    const open = async () => { await t.open(page); await waitOpen(page, t.el, true, "開く"); };

    await open();
    const size = await page.locator(t.close).boundingBox();
    assert.ok(size.width >= 44 && size.height >= 44, `閉じるボタンが小さい ${size.width}×${size.height}`);
    if (t.kind === "view" || t.label) assert.ok(await page.locator(t.close).getAttribute("aria-label"), "✕ に名前がある");
    await page.click(t.close); await waitOpen(page, t.el, false, "ボタンで閉じる");
    await open(); await page.keyboard.press("Escape"); await waitOpen(page, t.el, false, "Esc で閉じる");
    await open(); await back(page); await waitOpen(page, t.el, false, "戻るで閉じる");
    assert.equal(page.url(), before, "戻るでページから出ない");
    await open();
    await page.waitForTimeout(t.wait || 0);
    await page.locator(t.el).evaluate(e => e.dispatchEvent(new MouseEvent("click", { bubbles: true })));
    await waitOpen(page, t.el, t.kind === "form", "外側を押したとき");
    if (t.kind === "form") { await page.keyboard.press("Escape"); await waitOpen(page, t.el, false); }

    // 足した履歴が残っていない：もう一度戻ると、前のページに帰る
    await back(page);
    await page.waitForURL(origin + FROM);
    assert.deepEqual(errors, []);
    await close();
  });
}

test("ポップアップを閉じてすぐ別のを開いても、戻るは1回ずつ効く", async () => {
  const { page, close } = await start("/CoachSync/");
  await page.evaluate(() => openSampleModal());
  await page.waitForTimeout(100);
  await page.evaluate(() => { closeSampleModal(); openConfirm({ title: "確認", body: "", ok: "はい", onOk() { window.ran = true; } }); });
  await waitOpen(page, "#confirm-modal", true);
  await back(page);
  await waitOpen(page, "#confirm-modal", false, "確認だけが閉じる");
  assert.equal(await isOpen(page, "#sample-modal"), false);
  assert.equal(await page.evaluate(() => window.ran), undefined, "戻るで実行されない");
  // 重ねて開いたとき：上から1つずつ
  await page.evaluate(() => openSavedPlansModal()); await page.waitForTimeout(100);
  await page.evaluate(() => openConfirm({ title: "確認", body: "", ok: "はい", onOk() {} })); await page.waitForTimeout(100);
  await back(page); await waitOpen(page, "#confirm-modal", false);
  assert.equal(await isOpen(page, "#saved-modal"), true, "下のポップアップは残る");
  await back(page); await waitOpen(page, "#saved-modal", false);
  await back(page); await page.waitForURL(origin + FROM);
  await close();
});

test("TapScorebook：#id のアドレスで開いたカードも、戻ると一覧になり、開き直さない", async () => {
  const { page, close } = await start("/TapScorebook/");
  const id = await page.locator("#cardList [data-id]").nth(3).getAttribute("data-id");
  await page.goto(origin + FROM);
  await page.goto(`${origin}/TapScorebook/#${id}`);
  await waitOpen(page, "#modalBackdrop", true);
  assert.equal(new URL(page.url()).hash, "#" + id);
  await back(page); await waitOpen(page, "#modalBackdrop", false);
  assert.equal(new URL(page.url()).hash, "");
  await page.locator("#cardList [data-id]").nth(1).click(); await waitOpen(page, "#modalBackdrop", true);
  await page.click("#closeModalBtn"); await waitOpen(page, "#modalBackdrop", false, "✕ のあとに開き直さない");
  await back(page); await page.waitForURL(origin + FROM);
  await close();
});

test("開いたまま読み込み直しても、戻るが空ぶりしない", async () => {
  const { page, close } = await start("/CoachSync/");
  await page.evaluate(() => openSampleModal()); await page.waitForTimeout(150);
  await page.reload(); await page.waitForTimeout(400);
  assert.equal(await isOpen(page, "#sample-modal"), false);
  await back(page); await page.waitForURL(origin + FROM);
  await close();
});

test("閉じると、開く前に押したボタンへフォーカスが戻る", async () => {
  const { page, close } = await start("/TapScorebook/");
  await page.click("#posBarBtn"); await page.waitForTimeout(100);
  assert.ok(await page.evaluate(() => document.querySelector("#posSheet").contains(document.activeElement)), "開いたら中へ");
  await back(page); await page.waitForTimeout(200);
  assert.equal(await page.evaluate(() => document.activeElement.id), "posBarBtn");
  await close();
});

test("部品がなくても、✕ と「やめる」では閉じられる", async () => {
  for (const t of POPUPS) {
    const { page, errors, close } = await start(t.url, { block: "/shared/popup.v1.js" });
    if (t.prep) await t.prep(page);
    await t.open(page); await waitOpen(page, t.el, true, t.name);
    await page.click(t.close); await waitOpen(page, t.el, false, t.name);
    assert.deepEqual(errors, [], t.name);
    await close();
  }
});

test("閉じるのと同時に別のページへ移る・読み込み直しても、その移動を取り消さない", async () => {
  // noNav：移動を先に知らせるしくみ（window.navigation）がないブラウザ
  for (const noNav of [false, true]) {
    const { page, close } = await start("/CoachSync/");
    if (noNav) {
      await page.addInitScript(() => Object.defineProperty(window, "navigation", { value: undefined }));
      await page.reload();
    }
    for (const how of ["reload", "href"]) {
      await page.evaluate(() => { window.mark = 1; openSampleModal(); }); await page.waitForTimeout(150);
      await page.evaluate(h => {
        document.querySelector("#sample-modal .cs-x").click();
        if (h === "reload") location.reload(); else location.href = "/DugoutTools/";
      }, how);
      await page.waitForTimeout(700);
      if (how === "reload") assert.equal(await page.evaluate(() => window.mark), undefined, "読み込み直した");
      else assert.equal(page.url(), origin + "/DugoutTools/", "移った");
    }
    await close();
  }
});

test("TapScorebook：カードを開いたまま別の #id へ移ると、そのカードに入れ替わる", async () => {
  const { page, close } = await start("/TapScorebook/");
  const cards = await page.locator("#cardList [data-id]").evaluateAll(a => a.slice(0, 3).map(c => [c.dataset.id, c.querySelector(".card-name").textContent]));
  for (const [id, name] of cards) {
    await page.goto(`${origin}/TapScorebook/#${id}`); await waitOpen(page, "#modalBackdrop", true, id);
    assert.equal(await page.locator("#modalTitle").innerText(), name);
    assert.equal(new URL(page.url()).hash, "#" + id);
  }
  await back(page); await waitOpen(page, "#modalBackdrop", false, "戻ると一覧");
  assert.equal(new URL(page.url()).hash, "");
  await page.locator("#cardList [data-id]").nth(1).click(); await waitOpen(page, "#modalBackdrop", true);
  await page.click("#closeModalBtn"); await waitOpen(page, "#modalBackdrop", false, "✕ のあとに開き直さない");
  await close();
});

// TapScore は画面の移動を自分で履歴に入れる。ポップアップの分の履歴とぶつからないこと
test("TapScore：最初の画面・試合の画面で、戻るはポップアップだけを閉じ、画面の移動もずれない", async () => {
  const { page, errors, close } = await start("/TapScore/");
  const state = () => page.evaluate(() => ({ gid: !!ui.gid, tab: ui.gid ? ui.tab : "", view: ui.view || "", sheet: ui.sheet || "", hi: NAV.hi, ts: history.state && history.state.ts }));
  // 新しい試合を作る（閉じるのと同時に画面が進む）
  await page.evaluate(() => { ui.ng = { team: "" }; openSheet("new"); });
  await page.fill("#ng-opp", "あいて"); await page.click('[data-act="new-ok"]'); await page.waitForTimeout(300);
  let s = await state();
  assert.equal(s.gid, true, "試合の画面へ進む"); assert.equal(s.ts, s.hi, "履歴と画面がそろう");
  const tab0 = s.tab, other = tab0 === "stats" ? "log" : "stats";
  await page.click(`[role="tab"][data-tab="${other}"]`); await page.waitForTimeout(100);
  await page.evaluate(() => acts.tours()); await page.waitForTimeout(100);
  await back(page); await page.waitForTimeout(250);
  s = await state(); assert.deepEqual([s.sheet, s.tab, s.gid], ["", other, true], "選択画面だけが閉じ、タブはそのまま");
  // ✕ で閉じて、すぐ（履歴が戻り終わる前に）別の画面へ
  for (const wait of [0, 1, 5, 20]) {
    await page.evaluate(async w => { acts.tours(); await new Promise(r => setTimeout(r, 60)); acts["sheet-close"](); if (w) await new Promise(r => setTimeout(r, w)); acts.players(); ui.gid = null; render(); }, wait);
    await page.waitForTimeout(400);
    s = await state(); assert.equal(s.view, "players", `選手の画面に進んだまま（${wait}ミリ秒後）`); assert.equal(s.ts, s.hi);
    await back(page); await page.waitForTimeout(250);
    s = await state(); assert.equal(s.gid, true, "戻ると、もとの試合"); assert.equal(s.tab, other);
  }
  await back(page); await page.waitForTimeout(250); assert.equal((await state()).tab, tab0, "前のタブ");
  await back(page); await page.waitForTimeout(250); assert.equal((await state()).gid, false, "試合の一覧");
  await back(page); await page.waitForURL(origin + FROM);
  assert.deepEqual(errors, []);
  await close();
});

test("TapScore：名簿を保存せずに離れるときの確認で「離れる」と、来た画面に戻る", async () => {
  const { page, errors, close } = await start("/TapScore/");
  await page.evaluate(() => acts.players()); await page.waitForTimeout(100);
  await page.evaluate(() => acts.roster()); await page.waitForTimeout(100);
  for (const leave of [p => p.evaluate(() => acts["rs-back"]()), back]) {
    await page.evaluate(() => { ui.rdDirty = true; });
    await leave(page); await page.waitForTimeout(250);
    assert.equal(await page.evaluate(() => ui.sheet), "confirm");
    await back(page); await page.waitForTimeout(250);
    assert.deepEqual(await page.evaluate(() => [ui.sheet, ui.view, ui.rdDirty]), [null, "roster", true], "戻ると、確認だけが閉じる");
  }
  await page.evaluate(() => acts["rs-back"]()); await page.waitForTimeout(100);
  await page.click('[data-act="conf-ok"]'); await page.waitForTimeout(400);
  assert.equal(await page.evaluate(() => ui.view), "players");
  assert.equal(await page.evaluate(() => history.state.ts === NAV.hi), true);
  await back(page); await page.waitForTimeout(250); assert.equal(await page.evaluate(() => ui.view || ""), "");
  await back(page); await page.waitForURL(origin + FROM);
  assert.deepEqual(errors, []);
  await close();
});

test("閉じるときにアプリが動かしたスクロールの位置を、もとに戻さない", async () => {
  const { page, close } = await start("/TapScore/");
  await page.evaluate(() => { document.body.style.minHeight = "3000px"; scrollTo(0, 600); acts.tours(); }); await page.waitForTimeout(200);
  await page.evaluate(() => { acts["sheet-close"](); scrollTo(0, 0); }); await page.waitForTimeout(400);
  assert.equal(await page.evaluate(() => scrollY), 0);
  assert.equal(await page.evaluate(() => history.scrollRestoration), "auto");
  await close();
});

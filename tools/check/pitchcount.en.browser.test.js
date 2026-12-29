// PitchCount の英語版（/PitchCount/en/）を確かめる（多言語化の段階4-2b。Brief #133）。
// - 画面の文言がすべて英語の表から出る（表の欠けがなく、画面に日本語が出ない）
// - 英語版のルールの文と出典がそろっている（PC_RULE_MISSING_TEXT が空、表の項目がそろう）
// - 日付は「5/3 (Sun)」、共有の文の最後の行は「(Little League rules · Recorded with PitchCount · DugoutTools)」
// - 保存キーは pitchcount-en-v1。日本語版の記録は出さない
// - 使い方ページ（en/help.html）に日本語が出ず、§6 のデータの扱いの見出しがある
// - シリーズ一覧で PitchCount に (Japanese only) を付けない
// 見る場面：初めて開いた画面・チュートリアル・3つのルール（Little League・Pitch Smart・自分で決める）の4つのタブ・
// シート・AI相談の4種類と名前を伏せないとき・登板可否の共有・試合終了の共有
import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const NOW = new Date("2026-05-03T16:00:00Z"); // ニューヨークで 2026-05-03（日）12:00
const JA = /[\u3000-\u30ff\u3400-\u9fff\uff01-\uff60]/; // 全角の空白と句読点・ひらがな・カタカナ・漢字・全角の記号
const TABS = ["board", "count", "history", "settings"];

const data = (rule, cls) => ({
  v: 1, rule, custom: { day: "80", two: "120", week: "" },
  players: [
    { id: "p1", name: "Alex", no: "18", cls },
    { id: "p2", name: "Ben", no: "7", cls },
    { id: "p3", name: "Chris", no: "3", cls }
  ],
  outings: [
    { id: "o1", pid: "p1", date: "2026-05-02", n: 40, opp: "Tigers" },
    { id: "o2", pid: "p2", date: "2026-05-01", n: 10, opp: "Tigers" },
    { id: "o3", pid: "p2", date: "2026-05-02", n: 10, opp: "Hawks" },
    { id: "o4", pid: "p3", date: "2026-04-28", n: 70, opp: "Hawks" }
  ],
  live: null
});

// 画面に日本語がないことを確かめる。言語の切りかえの「日本語」のリンク（lang="ja"）だけは日本語のままでよい
function assertNoJapanese(text, where) {
  const lines = String(text).split("\n").filter(line => JA.test(line.replace(/日本語/g, "")));
  assert.deepEqual(lines, [], `${where} に日本語が出た`);
}

async function open(context, url, seed) {
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  await page.addInitScript(value => {
    if (sessionStorage.getItem("seeded")) return;
    sessionStorage.setItem("seeded", "1");
    localStorage.clear();
    // 日本語版の記録（英語版の画面には出ないはず）
    localStorage.setItem("pitchcount-v1", JSON.stringify({ v: 1, rule: "gakudo", custom: { day: "", two: "", week: "" }, players: [{ id: "j1", name: "日本の投手", no: "1", cls: "" }], outings: [], live: null }));
    if (value) localStorage.setItem("pitchcount-en-v1", value);
  }, seed ? JSON.stringify(seed) : null);
  await page.clock.install({ time: NOW });
  await page.goto(url);
  await page.waitForSelector("#main section");
  return { page, errors };
}

const tab = (page, v) => page.locator(`[role="tab"][data-act="tab"][data-v="${v}"]`).click();
async function sheetText(page) {
  const sheet = page.locator("#sheet");
  const areas = await sheet.locator("textarea").evaluateAll(list => list.map(x => x.value));
  return (await sheet.innerText()) + "\n" + areas.join("\n");
}

test("PitchCount の英語版の画面（文言・ルールの文・日付・共有の文・保存キー）", { timeout: 8 * 60 * 1000 }, async () => {
  const server = await startServer(ROOT);
  const url = `http://127.0.0.1:${server.address().port}/PitchCount/en/`;
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ timezoneId: "America/New_York", viewport: { width: 375, height: 844 }, serviceWorkers: "block", locale: "en-US" });

    // 初めて開いた画面とチュートリアル
    {
      const { page, errors } = await open(context, url, null);
      assert.equal(await page.evaluate(() => document.documentElement.lang), "en");
      assertNoJapanese(await page.locator("body").innerText(), "初めて開いた画面");
      const rules = await page.locator('#main [data-act="rule"]').evaluateAll(list => list.map(b => b.dataset.v));
      assert.deepEqual(rules, ["llus", "pitchsmart", "custom"], "英語版で出すルール");
      await page.locator('#main [data-act="rule"][data-v="llus"]').click();
      assertNoJapanese(await page.locator("body").innerText(), "ルールを選んだあと");
      await page.locator('#main [data-act="tour"]').first().click();
      for (let i = 0; i < 20; i++) {
        await page.waitForSelector("#tour .tcard");
        assertNoJapanese(await page.locator("#tour").innerText(), `チュートリアル ${i + 1}`);
        assertNoJapanese(await page.locator("body").innerText(), `チュートリアル ${i + 1} の画面`);
        const next = page.locator('#tour [data-act="tnext"]');
        if (!(await next.count())) break;
        await next.click();
      }
      assert.match(await page.locator("#main").innerText(), /Sample Alex/, "見本の投手の名前");
      await page.locator('#tour [data-act="sdel"]').click();
      assertNoJapanese(await page.locator("body").innerText(), "見本を消したあと");
      assert.deepEqual(await page.evaluate(() => window.PC_UI_MISSING_STRINGS), [], "英語の表に欠けた key がある");
      assert.deepEqual(errors, [], "ブラウザのエラー");
      await page.close();
    }

    for (const [rule, cls] of [["llus", "u12"], ["llus", "u16"], ["pitchsmart", "u18"], ["custom", ""]]) {
      const name = `${rule}/${cls || "なし"}`;
      const { page, errors } = await open(context, url, data(rule, cls));
      const main = await page.locator("#main").innerText();
      assert.match(main, /Alex/, `${name}：英語版の記録を読んでいない`);
      assert.doesNotMatch(main, /日本の投手/, `${name}：日本語版の記録が出た`);
      assert.match(main, /5\/3 \(Sun\)/, `${name}：日付の形`);
      for (const v of TABS) {
        await tab(page, v);
        assertNoJapanese(await page.locator("body").innerText(), `${name} の ${v}`);
      }
      // 設定：出典と確認日、言語の切りかえ
      await tab(page, "settings");
      const settings = await page.locator("#main").innerText();
      assert.match(settings, /Sources for the rules \(checked December 25, 2026\)/, `${name}：出典の見出し`);
      assert.equal(await page.locator('#main a[hreflang="ja"]').getAttribute("href"), "/PitchCount/");
      assert.match(settings, /Records are saved separately for each language/);
      // シート
      for (const [t, ...clicks] of [["history", '[data-act="addo"]'], ["history", '[data-act="edito"]'], ["settings", '[data-act="wipe"]'], ["board", "details summary", '[data-act="editp"]']]) {
        await tab(page, t);
        for (const sel of clicks) await page.locator("#main " + sel).first().click();
        assertNoJapanese(await sheetText(page), `${name} のシート ${clicks.join(" ")}`);
        await page.locator('#sheet [data-act="close"]').first().click();
      }
      // AI相談
      await tab(page, "board");
      for (const kind of ["plan", "ace", "share", "free"]) {
        await page.locator(`.consult [data-act="cq"][data-v="${kind}"]`).click();
        if (kind === "free") await page.locator("#cq-free").fill("Who should start on Sunday?");
        const q = await page.locator("#cq-text").inputValue();
        assertNoJapanese(q, `${name} の AI相談（${kind}）`);
        assert.match(q, /Answer in English/, `${name}：AI相談の答え方`);
      }
      await page.locator("#cq-hide").uncheck();
      assertNoJapanese(await page.locator("#cq-text").inputValue(), `${name} の AI相談（名前を出す）`);
      assertNoJapanese(await page.locator(".consult").innerText(), `${name} の AI相談の欄`);
      assert.match(await page.locator(".consult").innerText(), /don't ask AI — don't let them pitch/, "安全の文");
      // 登板可否の共有
      await page.locator('#main [data-act="shareBoard"]').click();
      const board = await page.locator("#sheet textarea").inputValue();
      assertNoJapanese(await sheetText(page), `${name} の登板可否の共有`);
      const foot = { llus: "(Little League rules · Recorded with PitchCount · DugoutTools)", pitchsmart: "(Pitch Smart rules · Recorded with PitchCount · DugoutTools)", custom: "(Custom limits · Recorded with PitchCount · DugoutTools)" }[rule];
      assert.equal(board.split("\n").at(-1), foot, `${name}：共有の文の最後の行`);
      assert.match(board, /^\[Who can pitch\] 5\/3 \(Sun\)/, `${name}：共有の文の1行目`);
      assert.equal(await page.locator("#sheet .linebtn").count(), 0, "英語版に LINE のボタンを出さない");
      await page.locator('#sheet [data-act="close"]').click();
      // 試合で数えて、試合終了の共有
      await tab(page, "count");
      await page.locator("#main form button.primary").click();
      // 先発（Alex）は休養日なので、確かめるシートが出る
      if (await page.locator('#sheet [data-act="yes"]').waitFor({ timeout: 2000 }).then(() => true, () => false)) {
        assertNoJapanese(await sheetText(page), `${name} の先発の確認`);
        await page.locator('#sheet [data-act="yes"]').click();
      }
      // 投げている投手が決まっていないときは、投げられる Chris を選ぶ
      if (!(await page.locator('#main [data-act="plus"]').count())) await page.locator('#main [data-act="cur"]', { hasText: "Chris" }).first().click();
      for (let i = 0; i < 3; i++) { await page.locator('#main [data-act="plus"]').click(); await page.clock.runFor(500); }
      assertNoJapanese(await page.locator("body").innerText(), `${name} の数える画面`);
      await page.locator('#main [data-act="adj"]').click();
      assertNoJapanese(await sheetText(page), `${name} の球数を直すシート`);
      await page.locator('#sheet [data-act="close"]').click();
      await page.locator('#main [data-act="finish"]').click();
      assertNoJapanese(await sheetText(page), `${name} の試合終了の確認`);
      await page.locator('#sheet [data-act="yes"]').click();
      const game = await page.locator("#sheet textarea").inputValue();
      assertNoJapanese(game, `${name} の試合終了の共有`);
      assert.equal(game.split("\n").at(-1), foot, `${name}：試合終了の共有の文の最後の行`);
      await page.locator('#sheet [data-act="close"]').click();
      // 保存キー
      const saved = JSON.parse(await page.evaluate(() => localStorage.getItem("pitchcount-en-v1")));
      assert.equal(saved.rule, rule);
      assert.equal(JSON.parse(await page.evaluate(() => localStorage.getItem("pitchcount-v1"))).players[0].name, "日本の投手", "日本語版の記録を書きかえた");
      // 表の欠け
      assert.deepEqual(await page.evaluate(() => window.PC_UI_MISSING_STRINGS), [], `${name}：英語の表に欠けた key がある`);
      assert.deepEqual(await page.evaluate(() => window.PC_RULE_MISSING_TEXT), [], `${name}：英語のルールの文に欠けがある`);
      // ページ全体が横にはみ出さない
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= 375), `${name}：375px幅で横にはみ出した`);
      assert.deepEqual(errors, [], `${name}：ブラウザのエラー`);
      await page.close();
    }

    // 英語のルールの表の項目がそろっている（画面で使わなかった区分名なども含めて）
    {
      const { page } = await open(context, url, null);
      const problems = await page.evaluate(() => {
        const out = [], table = window.PC_RULES_EN, rules = window.PC_RULES, ok = x => typeof x === "string" && x.trim() !== "";
        if (!table) return ["表がない"];
        if (!ok(table.checked)) out.push("確認日");
        if (!Array.isArray(table.sources) || !table.sources.length || !table.sources.every(ok)) out.push("出典");
        for (const id of table.order) {
          const r = table.rules[id];
          if (!Object.prototype.hasOwnProperty.call(rules, id)) out.push(id + "：計算がない");
          for (const f of ["name", "short", "desc"]) if (!r || !ok(r[f])) out.push(id + "：" + f);
          if (id !== "custom" && !(r.lines && r.lines.length && r.lines.every(ok))) out.push(id + "：lines");
          for (const code of rules[id].classes || []) if (!r.classes || !ok(r.classes[code])) out.push(id + "：区分 " + code);
        }
        // 英語版に日本のルールを出さない
        for (const id of table.order) if (["gakudo", "chu", "koko", "boys", "little"].includes(id)) out.push(id + "：日本のルール");
        // 英語の表の文に日本語がない
        if (/[\u3040-\u30ff\u3400-\u9fff]/.test(JSON.stringify(table))) out.push("日本語の文がある");
        if (/[\u3040-\u30ff\u3400-\u9fff]/.test(JSON.stringify(window.PC_UI_EN))) out.push("画面の文言に日本語がある");
        return out;
      });
      assert.deepEqual(problems, [], "英語のルールの表");
      // シリーズ一覧：PitchCount に (Japanese only) を付けない（ほかの日本語だけのアプリには付く）
      await page.waitForSelector("#dt-series a, #dt-series b");
      const series = await page.locator("#dt-series").innerText();
      assert.doesNotMatch(series, /PitchCount\s*\(Japanese only\)/);
      // TapScore にも英語版ができたので (Japanese only) は付かない。日本語だけの TapScorebook には付く
      assert.doesNotMatch(series, /TapScore\s*\(Japanese only\)/);
      assert.match(series, /TapScorebook\s*\(Japanese only\)/);
      await page.close();
    }

    // 使い方ページ
    {
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", error => errors.push(error.message));
      await page.goto(url + "help.html");
      await page.waitForSelector("#dt-series a, #dt-series b");
      const text = await page.locator("body").innerText();
      assertNoJapanese(text, "英語の使い方ページ");
      for (const h of ["Where it runs", "What is saved on this device", "When it connects to the internet"]) {
        assert.ok(await page.locator(`h3:text-is("${h}")`).count(), `使い方ページの見出し ${h}`);
      }
      assert.match(text, /Records are saved separately for each language/);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= 375), "使い方ページが375px幅で横にはみ出した");
      assert.deepEqual(errors, []);
      await page.close();
    }
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
});

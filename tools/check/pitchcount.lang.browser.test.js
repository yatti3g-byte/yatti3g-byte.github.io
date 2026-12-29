// PitchCount の言語ごとの決まり（多言語化の段階4-2の土台）を確かめる。
// - 共有の文の最後の行（§7）：「（{ルール名}のルール · PitchCountで記録 · DugoutTools）」、自分で決めたとき、URL を入れない
// - 保存キーは言語ごと（langs.js の storageKey。pitchcount- で始まらない値は使わない）
// - 共有の仕方：日本語は LINE、ほかの言語は端末の共有（使えない端末はコピー。共有が済んだとき・取り消したときはコピーしない）
// - 言語が2つ以上あるときだけ、設定に言語の切りかえと「記録は言語ごとに別に保存します」を出す
// - 控え：kind:"backup" を付ける。kind のない前の控えも読む。ほかの kind は読まない。
//   この言語版で使えないルールの控えは、ルールを未選択にして知らせる
// 英語版の入口はまだないので、入口の lang を en にし、langs.js に試験用の en の行を足したページで開く
// （画面の文言は en の表がないので日本語に倒れる）。
import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const NOW = new Date("2026-05-03T03:00:00Z");
const EN_RULES = {
  checked: "December 25, 2026", order: ["llus", "custom"], sources: ["test"],
  rules: {
    llus: { name: "Little League", short: "Little League", desc: "test", lines: ["- test"], classes: { u8: "6-8", u10: "9-10", u12: "11-12", u14: "13-14", u16: "15-16" } },
    custom: { name: "Custom", short: "Custom", desc: "test" }
  }
};
const data = (rule, extra = {}) => ({
  v: 1, rule, custom: { day: "80", two: "", week: "" },
  players: [{ id: "p1", name: "先発", no: "1", cls: "" }],
  outings: [{ id: "o1", pid: "p1", date: "2026-05-02", n: 30, opp: "" }],
  live: null, ...extra
});

async function open(context, url, { lang = "ja", seed = {}, enEntry = {}, onlyJa = false } = {}) {
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  if (lang === "en") {
    await page.route(/\/PitchCount\/(index\.html)?(\?.*)?$/, async route => {
      const response = await route.fetch();
      route.fulfill({ response, body: (await response.text()).replace('<html lang="ja">', '<html lang="en">') });
    });
  }
  // 言語が1つ（日本語だけ）のときの画面を見るために、langs.js から日本語のほかの行（en・es）を外す
  if (onlyJa) {
    await page.route(/\/PitchCount\/langs\.js$/, async route => {
      const response = await route.fetch();
      route.fulfill({ response, body: (await response.text()) + "\nwindow.PC_LANGS=window.PC_LANGS.filter(x=>x.code==='ja');" });
    });
  }
  // 日本語の画面でも、言語が2つあるときの言語の切りかえを見るために、en の行を足す
  if (lang === "en" || enEntry.addToJa) {
    const entry = { code: "en", label: "English", segment: "en/", storageKey: "pitchcount-en-v1", ui: null, rules: "PC_TEST_RULES", ...enEntry };
    delete entry.addToJa;
    await page.route(/\/PitchCount\/langs\.js$/, async route => {
      const response = await route.fetch();
      route.fulfill({ response, body: (await response.text()) + `\nwindow.PC_TEST_RULES=${JSON.stringify(EN_RULES)};window.PC_LANGS=window.PC_LANGS.filter(x=>x.code!=='en');window.PC_LANGS.push(${JSON.stringify(entry)});` });
    });
  }
  await page.addInitScript(values => {
    if (sessionStorage.getItem("seeded")) return;
    sessionStorage.setItem("seeded", "1");
    localStorage.clear();
    for (const [k, v] of Object.entries(values)) localStorage.setItem(k, v);
  }, Object.fromEntries(Object.entries(seed).map(([k, v]) => [k, JSON.stringify(v)])));
  await page.clock.install({ time: NOW });
  await page.goto(url);
  await page.waitForSelector("#main section");
  return { page, errors };
}
const shareText = async page => {
  await page.locator('#main [data-act="shareBoard"]').click();
  const text = await page.locator("#sheet textarea").inputValue();
  return text;
};
// 知らせ（#toast）に、その文が出るまで待つ（ファイルの読み込みやコピーは後から終わるため）
async function waitToast(page, re, message) {
  try {
    await page.waitForFunction(src => new RegExp(src).test(document.querySelector("#toast").textContent), re.source, { timeout: 5000 });
  } catch {
    assert.fail(`${message || "知らせ"}：${re} が出ない（${await page.locator("#toast").textContent()}）`);
  }
}
async function importBackup(page, backup) {
  await page.evaluate(() => { document.querySelector("#toast").textContent = ""; });
  await page.locator('[role="tab"][data-act="tab"][data-v="settings"]').click();
  await page.locator("#imp").setInputFiles({ name: "b.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(backup)) });
}

test("PitchCount の言語ごとの決まり（共有の文・保存キー・共有の仕方・言語の切りかえ・控え）", { timeout: 6 * 60 * 1000 }, async () => {
  const server = await startServer(ROOT);
  const url = `http://127.0.0.1:${server.address().port}/PitchCount/`;
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ timezoneId: "Asia/Tokyo", viewport: { width: 375, height: 844 }, serviceWorkers: "block" });

    // 日本語：共有の文の最後の行、LINE のボタン、言語が1つ（langs.js から en・es を外す）なら言語の切りかえは出ない
    {
      const { page, errors } = await open(context, url, { seed: { "pitchcount-v1": data("gakudo") }, onlyJa: true });
      const text = await shareText(page);
      assert.equal(text.split("\n").at(-1), "（学童のルール · PitchCountで記録 · DugoutTools）", "登板可否の共有の文の最後の行");
      assert.doesNotMatch(text, /https?:/, "共有の文に URL を入れない");
      assert.equal(await page.locator("#sheet .linebtn").count(), 1, "日本語は LINE で送るボタン");
      assert.equal(await page.locator('#sheet [data-act="nshare"]').count(), 0);
      await page.locator('#sheet [data-act="close"]').click();
      await page.locator('[role="tab"][data-act="tab"][data-v="settings"]').click();
      assert.doesNotMatch(await page.locator("#main").innerText(), /記録は言語ごとに別に保存します/, "言語が1つのときは言語の切りかえを出さない");
      // 試合終了の共有の文にも、ルール名を入れる
      await page.locator('[role="tab"][data-act="tab"][data-v="count"]').click();
      await page.locator('#main form button.primary').click();
      await page.locator('#main [data-act="plus"]').click();
      await page.locator('#main [data-act="finish"]').click();
      await page.locator('#sheet [data-act="yes"]').waitFor();
      await page.evaluate(() => { document.querySelector("#toast").textContent = ""; });
      await page.locator('#sheet [data-act="yes"]').click();
      const game = await page.locator("#sheet textarea").inputValue();
      assert.equal(game.split("\n").at(-1), "（学童のルール · PitchCountで記録 · DugoutTools）", "試合終了の共有の文の最後の行");
      assert.deepEqual(errors, []);
      await page.close();
    }
    // 自分で決めたとき
    {
      const { page } = await open(context, url, { seed: { "pitchcount-v1": data("custom") } });
      assert.equal((await shareText(page)).split("\n").at(-1), "（自分で決めた上限 · PitchCountで記録 · DugoutTools）");
      await page.close();
    }
    // 日本語の画面で言語が2つあるとき：言語の切りかえと知らせ
    {
      const { page } = await open(context, url, { seed: { "pitchcount-v1": data("gakudo") }, enEntry: { addToJa: true } });
      await page.locator('[role="tab"][data-act="tab"][data-v="settings"]').click();
      const link = page.locator('#main a[hreflang="en"]');
      assert.equal(await link.getAttribute("href"), "/PitchCount/en/");
      assert.equal(await link.innerText(), "English");
      assert.match(await page.locator("#main").innerText(), /記録は言語ごとに別に保存します/);
      await page.close();
    }

    // 英語の試験用の行：保存キーは pitchcount-en-v1。日本語の記録は出ない。端末の共有のボタン
    {
      const { page, errors } = await open(context, url, { lang: "en", seed: { "pitchcount-v1": data("gakudo"), "pitchcount-en-v1": data("llus", { players: [{ id: "e1", name: "Alex", no: "7", cls: "u12" }], outings: [] }) } });
      const main = await page.locator("#main").innerText();
      assert.match(main, /Alex/, "英語版の記録を読んでいない");
      assert.doesNotMatch(main, /先発/, "英語版の画面に日本語版の記録が出た");
      const text = await shareText(page);
      assert.equal(text.split("\n").at(-1), "（Little Leagueのルール · PitchCountで記録 · DugoutTools）", "英語版の共有の文（文言はまだ日本語に倒れる）");
      assert.equal(await page.locator("#sheet .linebtn").count(), 0, "英語版に LINE のボタンを出さない");
      // 端末の共有が済んだとき・取り消したときは、コピーに倒れない。共有できないとき（unsupported）だけコピーする
      for (const [result, copies] of [["shared", 0], ["cancelled", 0], ["unsupported", 1]]) {
        await page.evaluate(r => {
          window.__copies = 0;
          window.__share = window.__share || window.DTShare.share;
          window.__copy = window.__copy || window.DTShare.copy;
          window.DTShare.share = async () => r;
          window.DTShare.copy = async () => { window.__copies++; return true; };
          document.querySelector("#toast").textContent = "";
        }, result);
        await page.locator('#sheet [data-act="nshare"]').click();
        if (copies) await waitToast(page, /コピーしました/, `共有が ${result} のとき`);
        else await page.waitForTimeout(300);
        assert.equal(await page.evaluate(() => window.__copies), copies, `共有が ${result} のときのコピーの回数`);
        if (!copies) assert.equal(await page.locator("#toast").textContent(), "", `共有が ${result} のときに知らせを出した`);
      }
      await page.evaluate(() => { window.DTShare.share = window.__share; window.DTShare.copy = window.__copy; });
      // navigator.share のない端末（このブラウザ）ではコピーする
      await page.evaluate(() => { delete Navigator.prototype.share; });
      await page.locator('#sheet [data-act="nshare"]').click();
      await waitToast(page, /コピーしました|文字を選びました/);
      await page.locator('#sheet [data-act="close"]').click();
      // 投手を足すと、英語版の保存キーにだけ保存する
      const ja = await page.evaluate(() => localStorage.getItem("pitchcount-v1"));
      await page.locator("#main details summary").click();
      await page.locator("#np-name").fill("Ben");
      await page.locator('#main [data-form="addp"] button.primary').click();
      assert.deepEqual(JSON.parse(await page.evaluate(() => localStorage.getItem("pitchcount-en-v1"))).players.map(p => p.name), ["Alex", "Ben"]);
      assert.equal(await page.evaluate(() => localStorage.getItem("pitchcount-v1")), ja, "英語版で日本語版の保存を書きかえた");
      // 言語の切りかえ：日本語へのリンク
      await page.locator('[role="tab"][data-act="tab"][data-v="settings"]').click();
      assert.equal(await page.locator('#main a[hreflang="ja"]').getAttribute("href"), "/PitchCount/");
      assert.deepEqual(errors, []);
      await page.close();
    }
    // 保存キーに pitchcount- で始まらない値が書いてあっても使わない
    {
      const { page } = await open(context, url, { lang: "en", enEntry: { storageKey: "tapscore-games-v1" }, seed: { "tapscore-games-v1": data("llus") } });
      await page.locator('#main [data-act="rule"][data-v="llus"]').click();
      assert.equal(await page.evaluate(() => localStorage.getItem("tapscore-games-v1")), JSON.stringify(data("llus")), "ほかのアプリの保存を書きかえた");
      assert.equal(JSON.parse(await page.evaluate(() => localStorage.getItem("pitchcount-en-v1"))).rule, "llus");
      await page.close();
    }

    // 控え：作る控えに kind:"backup" を付ける
    {
      const { page } = await open(context, url, { seed: { "pitchcount-v1": data("gakudo") } });
      await page.locator('[role="tab"][data-act="tab"][data-v="settings"]').click();
      await page.locator('#main [data-act="export"]').click();
      const backup = JSON.parse(await page.locator("#sheet textarea").inputValue());
      assert.equal(backup.app, "PitchCount");
      assert.equal(backup.kind, "backup");
      await page.close();
    }
    // kind のない前の控えは読む。ほかの kind は読まない
    {
      const { page } = await open(context, url, { seed: { "pitchcount-v1": data("gakudo") } });
      await importBackup(page, { app: "PitchCount", kind: "settings", v: 1, at: 0, data: data("chu") });
      await waitToast(page, /PitchCountの控えではないようです/);
      await importBackup(page, { app: "PitchCount", v: 1, at: 0, data: data("chu") });
      await page.locator('#sheet [data-act="yes"]').waitFor();
      await page.evaluate(() => { document.querySelector("#toast").textContent = ""; });
      await page.locator('#sheet [data-act="yes"]').click();
      await waitToast(page, /^控えから戻しました$/);
      assert.equal(JSON.parse(await page.evaluate(() => localStorage.getItem("pitchcount-v1"))).rule, "chu");
      await page.close();
    }
    // 英語版で日本のルールの控えを読む → ルールを未選択にして知らせる
    {
      const { page } = await open(context, url, { lang: "en", seed: { "pitchcount-en-v1": data("llus") } });
      await importBackup(page, { app: "PitchCount", kind: "backup", v: 1, at: 0, data: data("gakudo") });
      await page.locator('#sheet [data-act="yes"]').waitFor();
      await page.evaluate(() => { document.querySelector("#toast").textContent = ""; });
      await page.locator('#sheet [data-act="yes"]').click();
      await waitToast(page, /ルールを未選択にしました。ルールと投手の区分を選び直してください/);
      assert.equal(JSON.parse(await page.evaluate(() => localStorage.getItem("pitchcount-en-v1"))).rule, "");
      await page.close();
    }
    // 日本語版で英語版のルールの控えを読む → 同じく知らせる
    {
      const { page } = await open(context, url, { seed: { "pitchcount-v1": data("gakudo") } });
      await importBackup(page, { app: "PitchCount", kind: "backup", v: 1, at: 0, data: data("pitchsmart") });
      await page.locator('#sheet [data-act="yes"]').waitFor();
      await page.evaluate(() => { document.querySelector("#toast").textContent = ""; });
      await page.locator('#sheet [data-act="yes"]').click();
      await waitToast(page, /ルールを未選択にしました/);
      await page.close();
    }
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
});

// PitchCount の英語版で使う球数ルール（Little League・Pitch Smart）の計算を確かめる。
// 出典（2026-12-25 に確認）：
// - Little League Baseball Regulation VI https://www.littleleague.org/playing-rules/pitch-count/
// - Pitch Smart https://www.mlb.com/pitch-smart/pitching-guidelines
// 英語版の入口はまだないので、入口の lang を en にし、langs.js に en の行と、試験用のルールの表を足したページで開く。
// 画面の文言は en の表がないので日本語に倒れる。登板可否の共有の文（boardText）から、投げられる球数と次に投げられる日を読む。
import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const NOW = new Date("2026-05-03T03:00:00Z"); // 日本時間 2026-05-03（日）12:00。共有の文は 5/3 の登板可否

const CLASS_NAMES = { u8: "Ages 6-8", u10: "Ages 9-10", u12: "Ages 11-12", u14: "Ages 13-14", u16: "Ages 15-16", u18: "Ages 17-18" };
const TEST_RULES = {
  checked: "2026-12-25",
  sources: ["test source"],
  order: ["llus", "pitchsmart", "custom"],
  rules: {
    llus: { name: "Little League", short: "Little League", desc: "test", classes: CLASS_NAMES, lines: ["- test"] },
    pitchsmart: { name: "Pitch Smart", short: "Pitch Smart", desc: "test", classes: CLASS_NAMES, lines: ["- test"] },
    custom: { name: "Custom", short: "Custom", desc: "test" }
  }
};

// 投手の名前に、期待する結果の見出しを入れておく（共有の文の行を名前で探す）
const CASES = {
  llus: [
    // 1日の上限（リーグ年齢）
    { name: "LL8", cls: "u8", outings: [], expect: "あと50球" },
    { name: "LL10", cls: "u10", outings: [], expect: "あと75球" },
    { name: "LL12", cls: "u12", outings: [], expect: "あと85球" },
    { name: "LL14", cls: "u14", outings: [], expect: "あと95球" },
    { name: "LL16", cls: "u16", outings: [], expect: "あと95球" },
    // 知らない区分（日本語版の学童の low など）は、先頭の区分（6〜8歳）として扱う
    // （日本語版のリトルリーグの前の部門 major・minor・inter は、読み込むときにリトル年齢の区分に読みかえる）
    { name: "LLunknown", cls: "low", outings: [], expect: "あと50球" },
    // 14歳以下の休養日：5/1 に 66球 → 4日休み → 5/6 から
    { name: "LL12rest66", cls: "u12", outings: [["2026-05-01", 66]], expect: /投げられない（5\/6\(水\)から）/ },
    // 5/1 に 65球 → 3日休み → 5/5 から
    { name: "LL12rest65", cls: "u12", outings: [["2026-05-01", 65]], expect: /投げられない（5\/5\(火\)から）/ },
    // 5/1 に 35球 → 1日休み → 5/3 から（今日は投げられる）
    { name: "LL12rest35", cls: "u12", outings: [["2026-05-01", 35]], expect: "あと85球" },
    // 15〜16歳は数え方が違う：5/1 に 66球 → 3日休み（14歳以下なら4日）→ 5/5 から
    { name: "LL16rest66", cls: "u16", outings: [["2026-05-01", 66]], expect: /投げられない（5\/5\(火\)から）/ },
    // 15〜16歳：5/2 に 30球 → 休みなし
    { name: "LL16rest30", cls: "u16", outings: [["2026-05-02", 30]], expect: "あと95球" },
    // 15〜16歳：5/2 に 31球 → 1日休み → 5/4 から
    { name: "LL16rest31", cls: "u16", outings: [["2026-05-02", 31]], expect: /投げられない（5\/4\(月\)から）/ },
    // 3日続けて投げない：5/1・5/2 に少しずつ投げた → 5/3 は投げられない、5/4 から
    { name: "LLconsec", cls: "u12", outings: [["2026-05-01", 10], ["2026-05-02", 10]], expect: /投げられない（5\/4\(月\)から）/ },
    // 5/2 だけ → 5/3 は投げられる
    { name: "LLone", cls: "u12", outings: [["2026-05-02", 10]], expect: "あと85球" },
    // 5/1 と 5/3（今日）に投げた → 続けてではないので、今日の残り
    { name: "LLgap", cls: "u12", outings: [["2026-05-01", 10], ["2026-05-03", 15]], expect: "あと70球" },
    // 出典の境目を固定する（休養日 r 日 → 投げた日の r+1 日後から）
    // 14歳以下：20球は休みなし、21球は1日
    { name: "LL12b20", cls: "u12", outings: [["2026-05-02", 20]], expect: "あと85球" },
    { name: "LL12b21", cls: "u12", outings: [["2026-05-02", 21]], expect: /投げられない（5\/4\(月\)から）/ },
    // 14歳以下：36球は2日（35球の1日は上の LL12rest35）
    { name: "LL12b36", cls: "u12", outings: [["2026-05-01", 36]], expect: /投げられない（5\/4\(月\)から）/ },
    // 14歳以下：50球は2日（4/30 に投げたら 5/3 から）、51球は3日（4/30 に投げたら 5/4 から）
    { name: "LL12b50", cls: "u12", outings: [["2026-05-01", 50]], expect: /投げられない（5\/4\(月\)から）/ },
    { name: "LL12b50ok", cls: "u12", outings: [["2026-04-30", 50]], expect: "あと85球" },
    { name: "LL12b51", cls: "u12", outings: [["2026-04-30", 51]], expect: /投げられない（5\/4\(月\)から）/ },
    // 15〜16歳：45球は1日、46球は2日
    { name: "LL16b45", cls: "u16", outings: [["2026-05-01", 45]], expect: "あと95球" },
    { name: "LL16b46", cls: "u16", outings: [["2026-05-01", 46]], expect: /投げられない（5\/4\(月\)から）/ },
    // 15〜16歳：60球は2日、61球は3日
    { name: "LL16b60", cls: "u16", outings: [["2026-04-30", 60]], expect: "あと95球" },
    { name: "LL16b61", cls: "u16", outings: [["2026-04-30", 61]], expect: /投げられない（5\/4\(月\)から）/ },
    // 15〜16歳：75球は3日（4/30 なら 5/4 から、4/29 なら 5/3 から）
    { name: "LL16b75", cls: "u16", outings: [["2026-04-30", 75]], expect: /投げられない（5\/4\(月\)から）/ },
    { name: "LL16b75ok", cls: "u16", outings: [["2026-04-29", 75]], expect: "あと95球" }
  ],
  pitchsmart: [
    { name: "PS8", cls: "u8", outings: [], expect: "あと50球" },
    { name: "PS14", cls: "u14", outings: [], expect: "あと95球" },
    { name: "PS16", cls: "u16", outings: [], expect: "あと95球" },
    { name: "PS18", cls: "u18", outings: [], expect: "あと105球" },
    // 17〜18歳：4/30 に 80球 → 3日休み → 5/4 から
    { name: "PS18rest80", cls: "u18", outings: [["2026-04-30", 80]], expect: /投げられない（5\/4\(月\)から）/ },
    // 17〜18歳：4/29 に 80球 → 3日休み → 5/3 から（今日は投げられる）
    { name: "PS18rest80b", cls: "u18", outings: [["2026-04-29", 80]], expect: "あと105球" },
    // 17〜18歳：4/29 に 81球 → 4日休み → 5/4 から
    { name: "PS18rest81", cls: "u18", outings: [["2026-04-29", 81]], expect: /投げられない（5\/4\(月\)から）/ },
    // 15〜16歳：4/29 に 76球 → 4日休み → 5/4 から（17〜18歳の数え方なら 3日で 5/3 から）
    { name: "PS16rest76", cls: "u16", outings: [["2026-04-29", 76]], expect: /投げられない（5\/4\(月\)から）/ },
    // 3日続けて投げない
    { name: "PSconsec", cls: "u18", outings: [["2026-05-01", 5], ["2026-05-02", 5]], expect: /投げられない（5\/4\(月\)から）/ }
  ]
};

function fixture(rule, cases) {
  const players = [], outings = [];
  cases.forEach((c, i) => {
    players.push({ id: "p" + i, name: c.name, no: "", cls: c.cls });
    c.outings.forEach(([date, n], j) => outings.push({ id: `o${i}-${j}`, pid: "p" + i, date, n, opp: "" }));
  });
  return { v: 1, rule, custom: { day: "", two: "", week: "" }, players, outings, live: null };
}

test("PitchCount の英語版のルール（Little League・Pitch Smart）の計算", { timeout: 5 * 60 * 1000 }, async () => {
  const server = await startServer(ROOT);
  const url = `http://127.0.0.1:${server.address().port}/PitchCount/`;
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ timezoneId: "Asia/Tokyo", viewport: { width: 375, height: 844 }, serviceWorkers: "block" });
    await context.addInitScript(() => {
      const value = new URLSearchParams(location.search).get("fixture");
      // 日本語版は pitchcount-v1、試験用の英語の行は pitchcount-en-v1 に保存する（保存キーは言語ごと）
      if (value) for (const key of ["pitchcount-v1", "pitchcount-en-v1"]) localStorage.setItem(key, value);
    });
    const errors = [];
    for (const [rule, cases] of Object.entries(CASES)) {
      const page = await context.newPage();
      page.on("pageerror", error => errors.push(`${rule}: ${error.message}`));
      await page.route(/\/PitchCount\/(index\.html)?(\?.*)?$/, async route => {
        const response = await route.fetch();
        route.fulfill({ response, body: (await response.text()).replace('<html lang="ja">', '<html lang="en">') });
      });
      await page.route(/\/PitchCount\/langs\.js$/, async route => {
        const response = await route.fetch();
        route.fulfill({ response, body: (await response.text()) +
          `\nwindow.PC_TEST_RULES=${JSON.stringify(TEST_RULES)};window.PC_LANGS=window.PC_LANGS.filter(x=>x.code!=='en');window.PC_LANGS.push({code:'en',storageKey:'pitchcount-en-v1',ui:null,rules:'PC_TEST_RULES'});` });
      });
      await page.clock.install({ time: NOW });
      await page.goto(url + "?fixture=" + encodeURIComponent(JSON.stringify(fixture(rule, cases))));
      await page.waitForSelector("#main section");
      assert.deepEqual(await page.evaluate(() => window.PC_RULE_MISSING_TEXT), [], `${rule}：試験用のルールの表に欠けがある`);
      // ルールが選ばれていること（英語版の order にあるので、未選択に戻らない）
      assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem("pitchcount-en-v1")).rule), rule);
      await page.locator('#main [data-act="shareBoard"]').click();
      const text = await page.locator("#sheet textarea").inputValue();
      for (const c of cases) {
        const line = text.split("\n").find(l => l.startsWith(c.name + "："));
        assert.ok(line, `${rule}：${c.name} の行がない\n${text}`);
        const state = line.slice(c.name.length + 1);
        if (typeof c.expect === "string") assert.equal(state, c.expect, `${rule}：${c.name}`);
        else assert.match(state, c.expect, `${rule}：${c.name}`);
      }
      await page.close();
    }
    assert.deepEqual(errors, [], "ブラウザのエラー");
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
});

// 日本語版のリトルリーグ（日本リトルリーグ野球協会。世界リトルリーグの規定を使う）：リトル年齢で上限、3日続けて投げない。
// 前の部門のコード（major・minor・inter）の保存データは、同じ上限のリトル年齢の区分に読みかえ、知らせを出して保存し直す
const JP_LITTLE = [
  { name: "J12", cls: "u12", outings: [], expect: "あと85球" },
  { name: "J10", cls: "u10", outings: [], expect: "あと75球" },
  { name: "J8", cls: "u8", outings: [], expect: "あと50球" },
  { name: "J14", cls: "u14", outings: [], expect: "あと95球" },
  { name: "Junknown", cls: "", outings: [], expect: "あと85球" }, // 区分なしは先頭（11〜12歳）
  { name: "Jmajor", cls: "major", outings: [], expect: "あと85球", now: "u12" },
  { name: "Jminor", cls: "minor", outings: [], expect: "あと75球", now: "u10" },
  { name: "Jinter", cls: "inter", outings: [], expect: "あと95球", now: "u14" },
  { name: "Jrest66", cls: "u12", outings: [["2026-05-01", 66]], expect: /投げられない（5\/6\(水\)から）/ },
  { name: "Jrest20", cls: "u12", outings: [["2026-05-02", 20]], expect: "あと85球" },
  { name: "Jconsec", cls: "u12", outings: [["2026-05-01", 10], ["2026-05-02", 10]], expect: /投げられない（5\/4\(月\)から）/ },
  { name: "Jgap", cls: "u10", outings: [["2026-04-30", 10], ["2026-05-02", 10]], expect: "あと75球" }
];

test("PitchCount の日本語版のリトルリーグ（リトル年齢・3日続けて投げない・前の部門の読みかえ）", { timeout: 5 * 60 * 1000 }, async () => {
  const server = await startServer(ROOT);
  const url = `http://127.0.0.1:${server.address().port}/PitchCount/`;
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ timezoneId: "Asia/Tokyo", viewport: { width: 375, height: 844 }, serviceWorkers: "block" });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.addInitScript(value => { if (!sessionStorage.getItem("seeded")) { sessionStorage.setItem("seeded", "1"); localStorage.setItem("pitchcount-v1", value); } },
      JSON.stringify(fixture("little", JP_LITTLE)));
    await page.clock.install({ time: NOW });
    await page.goto(url);
    await page.waitForSelector("#main section");
    // 前の部門を読みかえた知らせ
    assert.match(await page.locator("body").innerText(), /リトルリーグの区分を、部門（メジャー・マイナー・インターメディエート）から、規定どおりのリトル年齢に変えました/);
    // 読みかえた区分を保存し直している
    const saved = JSON.parse(await page.evaluate(() => localStorage.getItem("pitchcount-v1")));
    for (const c of JP_LITTLE) assert.equal(saved.players.find(p => p.name === c.name).cls, c.now || c.cls, `${c.name} の保存した区分`);
    await page.locator('#main [data-act="shareBoard"]').click();
    const text = await page.locator("#sheet textarea").inputValue();
    for (const c of JP_LITTLE) {
      const line = text.split("\n").find(l => l.startsWith(c.name + "："));
      assert.ok(line, `${c.name} の行がない\n${text}`);
      const state = line.slice(c.name.length + 1);
      if (typeof c.expect === "string") assert.equal(state, c.expect, c.name);
      else assert.match(state, c.expect, c.name);
    }
    // 開き直すと、もう知らせは出ない（保存し直したため）
    await page.reload();
    await page.waitForSelector("#main section");
    assert.doesNotMatch(await page.locator("body").innerText(), /規定どおりのリトル年齢に変えました/);
    assert.deepEqual(errors, [], "ブラウザのエラー");
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
});

// 読みかえの知らせの出し方：ルールがリトルリーグでなくても、起動時に読みかえたら出す。
// 控えは、実際に置き換えたときだけ出す（確認で取り消したとき・置き換える前の記録を残せずに戻さなかったときは出さない）
test("PitchCount のリトルリーグの区分の読みかえの知らせ（ルールによらず・控えを取り消したときは出さない）", { timeout: 5 * 60 * 1000 }, async () => {
  const server = await startServer(ROOT);
  const url = `http://127.0.0.1:${server.address().port}/PitchCount/`;
  const browser = await chromium.launch();
  const NOTICE = /規定どおりのリトル年齢に変えました/;
  const OLD = [{ name: "旧メジャー", cls: "major", outings: [] }, { name: "旧マイナー", cls: "minor", outings: [] }];
  const NEW = [{ name: "今の投手", cls: "u12", outings: [] }];
  const backup = { app: "PitchCount", kind: "backup", v: 1, at: 0, data: fixture("little", OLD) };
  async function open(context, data, failKeys = []) {
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.addInitScript(([value, fails]) => {
      if (!sessionStorage.getItem("seeded")) { sessionStorage.setItem("seeded", "1"); localStorage.setItem("pitchcount-v1", value); }
      if (fails.length) {
        const set = Storage.prototype.setItem;
        Storage.prototype.setItem = function (k, v) { if (fails.includes(k)) throw new DOMException("full", "QuotaExceededError"); return set.call(this, k, v); };
      }
    }, [JSON.stringify(data), failKeys]);
    await page.clock.install({ time: NOW });
    await page.goto(url);
    await page.waitForSelector("#main section");
    return { page, errors };
  }
  const body = page => page.locator("body").innerText();
  async function chooseBackup(page) {
    await page.locator('[role="tab"][data-act="tab"][data-v="settings"]').click();
    await page.locator("#imp").setInputFiles({ name: "pitchcount.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(backup)) });
    await page.waitForSelector("#sheet [data-act=\"yes\"]");
  }
  try {
    const context = await browser.newContext({ timezoneId: "Asia/Tokyo", viewport: { width: 375, height: 844 }, serviceWorkers: "block" });

    // 学童を選んでいる状態で、前の部門のコードの保存データを開く → 知らせが出て、読みかえて保存し直す
    {
      const { page, errors } = await open(context, fixture("gakudo", OLD));
      assert.match(await body(page), NOTICE, "リトルリーグ以外のルールで開いたときに、読みかえの知らせが出ない");
      const saved = JSON.parse(await page.evaluate(() => localStorage.getItem("pitchcount-v1")));
      assert.deepEqual(saved.players.map(p => p.cls), ["u12", "u10"], "読みかえた区分を保存していない");
      await page.reload();
      await page.waitForSelector("#main section");
      assert.doesNotMatch(await body(page), NOTICE, "保存し直したのに、開き直すと知らせが出る");
      assert.deepEqual(errors, []);
      await page.close();
    }
    // 控えを読んで、確認で取り消す → 知らせは出ない
    {
      const { page, errors } = await open(context, fixture("little", NEW));
      assert.doesNotMatch(await body(page), NOTICE);
      await chooseBackup(page);
      await page.locator('#sheet [data-act="close"]').click();
      // 画面を描き直してから見る（帯は描き直したときに出るため）
      await page.locator('[role="tab"][data-act="tab"][data-v="board"]').click();
      assert.doesNotMatch(await body(page), NOTICE, "控えを取り消したのに、読みかえの知らせが出た");
      assert.deepEqual(errors, []);
      await page.close();
    }
    // 置き換える前の記録を残せずに戻さなかった → 知らせは出ない
    {
      const { page, errors } = await open(context, fixture("little", NEW), ["pitchcount-v1.before-restore"]);
      await chooseBackup(page);
      await page.locator('#sheet [data-act="yes"]').click();
      assert.match(await page.locator("#toast").innerText(), /控えからは戻していません/);
      await page.locator('[role="tab"][data-act="tab"][data-v="board"]').click();
      assert.doesNotMatch(await body(page), NOTICE, "控えから戻さなかったのに、読みかえの知らせが出た");
      assert.deepEqual(errors, []);
      await page.close();
    }
    // 実際に置き換えた → 知らせが出る
    {
      const { page, errors } = await open(context, fixture("little", NEW));
      await chooseBackup(page);
      await page.locator('#sheet [data-act="yes"]').click();
      assert.match(await body(page), NOTICE, "前の部門のコードの控えに置き換えたのに、知らせが出ない");
      const saved = JSON.parse(await page.evaluate(() => localStorage.getItem("pitchcount-v1")));
      assert.deepEqual(saved.players.map(p => p.cls), ["u12", "u10"]);
      assert.deepEqual(errors, []);
      await page.close();
    }
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
});

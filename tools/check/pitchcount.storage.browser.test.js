// PitchCount の保存の読み書き（shared/storage.v1.js の DTStorage に置きかえた）が、今までと同じに動くことを確かめる。
// 部品を読みこめたときと、読みこめないとき（今までどおり localStorage を直接使う）の両方で、次を見る。
// - 保存データを読み、投手を足すと保存される
// - 読めない保存データ（壊れた JSON・形の違う JSON・空の文字）は、元の文字のまま pitchcount-v1.broken に残し、知らせを出して新しく始める
// - 保存できないときは「この画面では保存できません」を出す
// - 控えで置き換える前の記録を pitchcount-v1.before-restore に残す
// - 起動時に localStorage を使えないとき・.broken に残せないとき・置き換える前の記録を残せないときの守り
import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const NOW = new Date("2026-05-03T03:00:00Z");
const KEY = "pitchcount-v1";
const VALID = {
  v: 1, rule: "gakudo", custom: { day: "", two: "", week: "" },
  players: [{ id: "p1", name: "先発", no: "1", cls: "" }],
  outings: [{ id: "o1", pid: "p1", date: "2026-05-02", n: 40, opp: "ホークス" }],
  live: null
};

async function open(context, url, { raw, noModule, failWrite, failKeys, noStorage } = {}) {
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  if (noModule) await page.route(/\/shared\/storage\.v1\.js$/, route => route.fulfill({ status: 404, body: "" }));
  // failKeys：そのキーへの書き込みだけ失敗させる。noStorage：localStorage そのものを使えなくする（プライベートブラウズの一部など）
  const fails = failKeys || (failWrite ? [KEY] : []);
  await page.addInitScript(([key, value, failList, blocked]) => {
    if (!sessionStorage.getItem("seeded")) {
      sessionStorage.setItem("seeded", "1");
      localStorage.clear();
      if (value !== null) localStorage.setItem(key, value);
    }
    if (failList.length) {
      const set = Storage.prototype.setItem;
      Storage.prototype.setItem = function (k, v) {
        if (failList.includes(k)) throw new DOMException("full", "QuotaExceededError");
        return set.call(this, k, v);
      };
    }
    if (blocked) Object.defineProperty(window, "localStorage", { configurable: true, get() { throw new DOMException("denied", "SecurityError"); } });
  }, [KEY, raw === undefined ? null : raw, fails, !!noStorage]);
  await page.clock.install({ time: NOW });
  await page.goto(url);
  await page.waitForSelector("#main section, #main .plist, #main .rules");
  return { page, errors };
}

const stored = (page, key) => page.evaluate(k => localStorage.getItem(k), key);

test("PitchCount の保存（DTStorage と、部品がないときの予備）", { timeout: 5 * 60 * 1000 }, async () => {
  const server = await startServer(ROOT);
  const url = `http://127.0.0.1:${server.address().port}/PitchCount/`;
  const browser = await chromium.launch();
  try {
    for (const noModule of [false, true]) {
      const label = noModule ? "部品なし" : "部品あり";
      const context = await browser.newContext({ timezoneId: "Asia/Tokyo", viewport: { width: 375, height: 844 }, serviceWorkers: "block" });

      // 保存データを読み、投手を足すと保存される
      {
        const { page, errors } = await open(context, url, { raw: JSON.stringify(VALID), noModule });
        assert.equal(await page.evaluate(() => !!window.DTStorage), !noModule, `${label}：部品の読みこみ`);
        assert.match(await page.locator("#main").innerText(), /先発/, `${label}：保存データを読めていない`);
        await page.locator("#main details summary").click();
        await page.locator("#np-name").fill("中継ぎ");
        await page.locator('#main [data-form="addp"] button.primary').click();
        const saved = JSON.parse(await stored(page, KEY));
        assert.deepEqual(saved.players.map(p => p.name), ["先発", "中継ぎ"], `${label}：投手を足したのに保存されていない`);
        assert.equal(await stored(page, KEY + ".broken"), null, `${label}：読める保存データなのに .broken ができた`);
        assert.deepEqual(errors, [], `${label}：ブラウザのエラー`);
        await page.close();
      }

      // 読めない保存データは、元の文字のまま .broken に残し、知らせを出して新しく始める
      for (const raw of ["{bad json", '{"players":3}', "", "[1,2]"]) {
        const { page, errors } = await open(context, url, { raw, noModule });
        assert.equal(await stored(page, KEY + ".broken"), raw, `${label}：読めない保存データ ${JSON.stringify(raw)} が元の文字のまま残っていない`);
        assert.match(await page.locator("body").innerText(), /保存していた記録を読めなかったため、新しく始めました/, `${label}：読めない保存データの知らせ（${JSON.stringify(raw)}）`);
        assert.equal(await stored(page, KEY), raw, `${label}：読み込んだだけで元の保存データを上書きした（${JSON.stringify(raw)}）`);
        assert.deepEqual(errors, [], `${label}：ブラウザのエラー`);
        await page.close();
      }

      // 保存できないときは、知らせを出す（記録は画面に残る）
      {
        const { page, errors } = await open(context, url, { raw: JSON.stringify(VALID), noModule, failWrite: true });
        // 相談の種類を選ぶ操作は、保存のほかに知らせを出さないので、保存できないときの知らせがそのまま見える
        await page.locator('.consult [data-act="cq"][data-v="ace"]').click();
        assert.match(await page.locator("#toast").innerText(), /この画面では保存できません。閉じると記録が消えます/, `${label}：保存できないときの知らせ`);
        assert.match(await page.locator("body").innerText(), /この画面では記録を保存できません/, `${label}：保存できないときの帯`);
        assert.deepEqual(errors, [], `${label}：ブラウザのエラー`);
        await page.close();
      }

      // 起動時に localStorage を使えないときは、保存できない帯を出して動く
      {
        const { page, errors } = await open(context, url, { raw: JSON.stringify(VALID), noModule, noStorage: true });
        assert.match(await page.locator("body").innerText(), /この画面では記録を保存できません。閉じると消えます。/, `${label}：localStorage を使えないときの帯`);
        assert.deepEqual(errors, [], `${label}：localStorage を使えないときのブラウザのエラー`);
        await page.close();
      }

      // 読めない保存データを .broken に残せないときは、知らせを出して保存を止める（元の保存データを上書きしない）
      {
        const raw = "{bad json";
        const { page, errors } = await open(context, url, { raw, noModule, failKeys: [KEY + ".broken"] });
        assert.match(await page.locator("body").innerText(), /保存していた記録を読めませんでした。記録を消さないよう、この画面では保存しません。/, `${label}：.broken に残せないときの帯`);
        // 新しく始めたのでルールは未選択。ルールを選ぶと、投手のいない画面に投手の追加の欄が出る
        await page.locator('#main [data-act="rule"][data-v="gakudo"]').click();
        await page.locator("#np-name").fill("新しい投手");
        await page.locator('#main [data-form="addp"] button.primary').click();
        assert.match(await page.locator("#main").innerText(), /新しい投手/, `${label}：保存を止めても画面では使える`);
        assert.equal(await stored(page, KEY), raw, `${label}：保存を止めたのに、元の保存データを上書きした`);
        assert.equal(await stored(page, KEY + ".broken"), null, `${label}：.broken ができている`);
        assert.deepEqual(errors, [], `${label}：ブラウザのエラー`);
        await page.close();
      }

      // 置き換える前の記録を残せないときは、控えから戻さない
      {
        const { page, errors } = await open(context, url, { raw: JSON.stringify(VALID), noModule, failKeys: [KEY + ".before-restore"] });
        const backup = { app: "PitchCount", v: 1, at: Date.now(), data: { ...VALID, players: [{ id: "q1", name: "控えの投手", no: "9", cls: "" }], outings: [] } };
        await page.locator('[role="tab"][data-act="tab"][data-v="settings"]').click();
        await page.locator("#imp").setInputFiles({ name: "pitchcount.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(backup)) });
        await page.locator('#sheet [data-act="yes"]').click();
        assert.match(await page.locator("#toast").innerText(), /いまの記録を残せなかったので、控えからは戻していません/, `${label}：置き換える前の記録を残せないときの知らせ`);
        assert.deepEqual(JSON.parse(await stored(page, KEY)).players.map(p => p.name), ["先発"], `${label}：置き換える前の記録を残せないのに、控えから戻した`);
        assert.equal(await stored(page, KEY + ".before-restore"), null, `${label}：.before-restore ができている`);
        assert.deepEqual(errors, [], `${label}：ブラウザのエラー`);
        await page.close();
      }

      // 控えで置き換える前の記録を .before-restore に残す
      {
        const { page, errors } = await open(context, url, { raw: JSON.stringify(VALID), noModule });
        const backup = { app: "PitchCount", v: 1, at: Date.now(), data: { ...VALID, players: [{ id: "q1", name: "控えの投手", no: "9", cls: "" }], outings: [] } };
        await page.locator('[role="tab"][data-act="tab"][data-v="settings"]').click();
        await page.locator("#imp").setInputFiles({ name: "pitchcount.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(backup)) });
        await page.locator('#sheet [data-act="yes"]').click();
        // 画面に出ている記録（AI相談の予定など、画面を開いたときに足したものを含む）がそのまま残る
        const kept = JSON.parse(await stored(page, KEY + ".before-restore"));
        assert.deepEqual([kept.rule, kept.players, kept.outings], [VALID.rule, VALID.players, VALID.outings], `${label}：置き換える前の記録が残っていない`);
        assert.deepEqual(JSON.parse(await stored(page, KEY)).players.map(p => p.name), ["控えの投手"], `${label}：控えから戻していない`);
        assert.deepEqual(errors, [], `${label}：ブラウザのエラー`);
        await page.close();
      }
      await context.close();
    }
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
});

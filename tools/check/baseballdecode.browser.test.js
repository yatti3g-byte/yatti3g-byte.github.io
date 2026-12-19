// BaseballDecode の当日チェック確認。
// 日付が変わると自主練・確認チェックだけが空に戻り、
// 保存したカード（見返すカード）と絞り込みは残ることを確かめる。
// 部品（storage.v1.js / datetime.v1.js）が読み込めないときの予備処理でも同じこと。
import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");

async function scenario(browser, origin, partsAbsent) {
  const context = await browser.newContext({
    viewport: { width: 375, height: 812 },
    reducedMotion: "reduce",
    timezoneId: "Asia/Tokyo"
  });
  const errors = [];
  context.on("page", (page) => page.on("pageerror", (e) => errors.push(e.message)));
  await context.route("**/*", async (route) => {
    const url = route.request().url();
    if (partsAbsent && (url.endsWith("/shared/storage.v1.js") || url.endsWith("/shared/datetime.v1.js"))) {
      // 部品が読み込めない状態（予備処理で動くこと）
      return route.fulfill({ status: 200, contentType: "text/javascript", body: "" });
    }
    if (url.startsWith(origin) || url.startsWith("data:") || url.startsWith("blob:")) return route.continue();
    return route.abort();
  });
  const page = await context.newPage();
  try {
    // 前日（2026-12-12）のチェックと、保存済みカード・絞り込みを用意する
    await page.addInitScript(() => {
      localStorage.setItem("baseballdecode-pinned", JSON.stringify(["bat-001"]));
      localStorage.setItem("baseballdecode-checked", JSON.stringify({ date: "2026-12-12", ids: ["bat-001"] }));
      localStorage.setItem("baseballdecode-role", JSON.stringify("投手"));
      localStorage.setItem("baseballdecode-layer", JSON.stringify("L3"));
    });
    await page.clock.install({ time: new Date("2026-12-13T10:00:00+09:00") });
    await page.goto(origin + "/BaseballDecode/");
    await page.waitForTimeout(300);

    const label = partsAbsent ? "部品なし" : "部品あり";
    assert.deepEqual(errors, [], label + "でエラーがあります");

    // 絞り込み（投手・L3）は残っている。保存値はコード化の前の日本語名
    // （"投手"）で、コードへ読みかえて表示される
    assert.equal(
      await page.locator('.role-pill[data-role="pitcher"]').getAttribute("aria-pressed"),
      "true", label + "：ポジションの絞り込みが残っていません");
    assert.equal(
      await page.locator('.layer-pill[data-layer="L3"]').getAttribute("aria-pressed"),
      "true", label + "：レイヤーの絞り込みが残っていません");

    // 見返すタブ：保存済みカードは絞り込みで隠れず、前日のチェックは消えている
    await page.locator("#tab-pinned").click();
    await page.waitForTimeout(100);
    const cardsText = await page.locator("#cards-container").innerText();
    assert.ok(cardsText.includes("体がひらく"), label + "：保存済みカードが見えません");
    assert.ok(!cardsText.includes("確認完了"), label + "：前日のチェックが残っています");
    assert.equal(await page.locator("#pin-count-badge").innerText(), "1",
      label + "：保存済みカードの数が違います");

    // 今日のチェックを付ける
    await page.locator('#cards-container button[aria-label="今日の自主練・確認完了チェック"]').click();
    await page.waitForTimeout(100);
    let saved = await page.evaluate(() => ({
      pinned: JSON.parse(localStorage.getItem("baseballdecode-pinned")),
      checked: JSON.parse(localStorage.getItem("baseballdecode-checked")),
      role: JSON.parse(localStorage.getItem("baseballdecode-role"))
    }));
    assert.deepEqual(saved.checked, { date: "2026-12-13", ids: ["bat-001"] },
      label + "：今日のチェックが保存されていません");

    // 開いたまま日付が変わり、タブに戻ったときもチェックだけ空に戻る
    await page.clock.setFixedTime(new Date("2026-12-14T09:00:00+09:00"));
    await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
    await page.waitForTimeout(100);
    const afterText = await page.locator("#cards-container").innerText();
    assert.ok(afterText.includes("体がひらく"), label + "：日付変更後に保存済みカードが消えています");
    assert.ok(!afterText.includes("確認完了"), label + "：日付変更後にチェックが残っています");
    saved = await page.evaluate(() => ({
      pinned: JSON.parse(localStorage.getItem("baseballdecode-pinned")),
      checked: JSON.parse(localStorage.getItem("baseballdecode-checked")),
      role: JSON.parse(localStorage.getItem("baseballdecode-role"))
    }));
    assert.deepEqual(saved.pinned, ["bat-001"], label + "：保存済みカードが残っていません");
    assert.deepEqual(saved.checked, { date: "2026-12-14", ids: [] },
      label + "：日付変更後のチェックが空に戻っていません");
    // 保存し直すとコード（pitcher）で保存される
    assert.equal(saved.role, "pitcher", label + "：絞り込みが残っていません");
    assert.deepEqual(errors, [], label + "でエラーがあります");
  } finally {
    await context.close();
  }
}

test("BaseballDecode daily checks reset on date change, pins and filters remain", async function () {
  const server = await startServer(ROOT);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  try {
    await scenario(browser, origin, false);
    await scenario(browser, origin, true);
  } finally {
    await browser.close();
    server.close();
  }
});

// BaseballDecode のカード詳細とブラウザの「戻る」「進む」の確認。
// - カードを開いて「戻る」で前の画面（タブとスクロール位置）に戻る
// - 関連語へ移って「戻る」で前のカードに戻り、「進む」で開き直す
// - #<id> の直接表示では「戻る」で前のページへ戻る
// - 閉じるボタンで閉じたあとの「戻る」で詳細が開き直さない
import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");

async function openPage(browser, origin) {
  const context = await browser.newContext({
    viewport: { width: 375, height: 812 },
    reducedMotion: "reduce",
    timezoneId: "Asia/Tokyo",
    colorScheme: "dark"
  });
  const errors = [];
  context.on("page", (page) => page.on("pageerror", (e) => errors.push(e.message)));
  await context.route("**/*", async (route) => {
    const url = route.request().url();
    if (url.startsWith(origin) || url.startsWith("data:") || url.startsWith("blob:")) {
      return route.continue();
    }
    return route.abort();
  });
  const page = await context.newPage();
  return { context, page, errors };
}

async function modalId(page) {
  return page.evaluate(() => {
    const modal = document.getElementById("detail-modal");
    if (modal.classList.contains("hidden")) return null;
    return document.getElementById("modal-id-badge").textContent.replace(/^#/, "").toLowerCase();
  });
}

async function waitModalId(page, id) {
  await page.waitForFunction((expected) => {
    const modal = document.getElementById("detail-modal");
    if (!expected) return modal.classList.contains("hidden");
    return !modal.classList.contains("hidden")
      && document.getElementById("modal-id-badge").textContent.toLowerCase() === "#" + expected;
  }, id);
  assert.equal(await modalId(page), id);
}

// 関連語のある語と、その関連語をデータから取る（固定の語に寄せない）
async function pickWordWithRelated(page) {
  return page.evaluate(() => {
    const word = WORDS_DATA.find((w) => Array.isArray(w.relatedIds) && w.relatedIds.length > 0);
    return { id: word.id, relatedId: word.relatedIds[0] };
  });
}

async function openCardById(page, id) {
  await page.evaluate((wordId) => {
    const el = document.querySelector(`[onclick="openDetailModal('${wordId}')"]`);
    if (!el) throw new Error("カードが見つかりません: " + wordId);
    el.click();
  }, id);
  await waitModalId(page, id);
}

test("BaseballDecode detail closes with browser back and reopens with forward", async function () {
  const server = await startServer(ROOT);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  try {
    const { context, page, errors } = await openPage(browser, origin);
    try {
      await page.goto(origin + "/BaseballDecode/");
      await page.waitForTimeout(300);
      const { id, relatedId } = await pickWordWithRelated(page);

      // 悩みタブでスクロールした状態からカードを開く
      await page.locator("#tab-symptom").click();
      await page.waitForTimeout(100);
      await page.evaluate(() => window.scrollTo(0, 500));
      await page.waitForTimeout(50);
      const scrollBefore = await page.evaluate(() => window.scrollY);
      await openCardById(page, id);
      assert.equal(await page.evaluate(() => location.hash), "#" + id);

      // 関連語へ移ると履歴がもう1つ積まれる
      await page.locator("#modal-related button").first().click();
      await waitModalId(page, relatedId);
      assert.equal(await page.evaluate(() => location.hash), "#" + relatedId);

      // 「戻る」で前のカード、「戻る」で元のタブとスクロール位置
      await page.goBack();
      await waitModalId(page, id);
      await page.goBack();
      await waitModalId(page, null);
      assert.equal(await page.evaluate(() => location.hash), "");
      assert.equal(await page.locator("#tab-symptom").getAttribute("aria-selected"), "true",
        "戻ったときに元のタブが選ばれていません");
      const scrollAfter = await page.evaluate(() => window.scrollY);
      assert.ok(Math.abs(scrollAfter - scrollBefore) <= 2,
        `戻ったときにスクロール位置がずれています（前 ${scrollBefore}、後 ${scrollAfter}）`);

      // 「進む」でカードが開き直し、もう1回で関連語へ進む
      await page.goForward();
      await waitModalId(page, id);
      await page.goForward();
      await waitModalId(page, relatedId);
      assert.deepEqual(errors, []);
    } finally {
      await context.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
});

test("BaseballDecode close button consumes the pushed history", async function () {
  const server = await startServer(ROOT);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  try {
    const { context, page, errors } = await openPage(browser, origin);
    try {
      // 前のページから来て、カード→関連語と開いてから閉じるボタンで閉じる
      await page.goto(origin + "/BaseballDecode/help.html");
      await page.waitForTimeout(200);
      await page.goto(origin + "/BaseballDecode/");
      await page.waitForTimeout(300);
      const { id, relatedId } = await pickWordWithRelated(page);
      await openCardById(page, id);
      await page.locator("#modal-related button").first().click();
      await waitModalId(page, relatedId);

      await page.locator("#detail-close-btn").click();
      await waitModalId(page, null);
      assert.equal(await page.evaluate(() => location.hash), "",
        "閉じるボタンで閉じたら # が消えていません");

      // 閉じたあとの「戻る」は前のページへ戻り、詳細は開き直さない
      await page.goBack();
      await page.waitForTimeout(200);
      assert.ok(page.url().endsWith("/BaseballDecode/help.html"),
        "閉じたあとの「戻る」で前のページに戻っていません: " + page.url());
      assert.deepEqual(errors, []);
    } finally {
      await context.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
});

test("BaseballDecode direct hash link keeps back to the previous page", async function () {
  const server = await startServer(ROOT);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  try {
    const { context, page, errors } = await openPage(browser, origin);
    try {
      await page.goto(origin + "/BaseballDecode/");
      await page.waitForTimeout(300);
      const { id, relatedId } = await pickWordWithRelated(page);

      // #<id> で直接開いたら、「戻る」は前のページへ
      await page.goto(origin + "/BaseballDecode/help.html");
      await page.waitForTimeout(200);
      await page.goto(origin + "/BaseballDecode/#" + id);
      await page.waitForTimeout(300);
      await waitModalId(page, id);
      await page.goBack();
      await page.waitForTimeout(200);
      assert.ok(page.url().endsWith("/BaseballDecode/help.html"),
        "直接表示の「戻る」で前のページに戻っていません: " + page.url());

      // 直接表示から関連語へ移って閉じるボタンで閉じたら、
      // 「戻る」で最初のカードが開き直さず、前のページへ戻る
      await page.goto(origin + "/BaseballDecode/#" + id);
      await page.waitForTimeout(300);
      await waitModalId(page, id);
      await page.locator("#modal-related button").first().click();
      await waitModalId(page, relatedId);
      await page.locator("#detail-close-btn").click();
      await waitModalId(page, null);
      assert.equal(await page.evaluate(() => location.hash), "",
        "直接表示から閉じたら # が消えていません");
      await page.goBack();
      await page.waitForTimeout(200);
      assert.ok(page.url().endsWith("/BaseballDecode/help.html"),
        "直接表示から閉じたあとの「戻る」で前のページに戻っていません: " + page.url());
      assert.deepEqual(errors, []);
    } finally {
      await context.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
});

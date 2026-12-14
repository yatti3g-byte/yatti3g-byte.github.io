// BaseballDecode の用語データ・図を別ファイルに分けたあとの、読みこみ失敗時の確認。
// - data/ のファイルを1つ読めなくしたとき、知らせを出し空の一覧を出さない
// - diagrams.js を読めなくしたとき、図の欄を出さず本文は出す
// 分けても中身が変わらないこと（WORDS_DATA・図の出力・詳細の文字が main と同じこと）は、
// このPRのCIで一致を確かめたため、ここには残していない。
import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const LOAD_ERROR = "用語のデータを読みこめませんでした。通信のよい所でページを読み直してください。";

async function openPage(browser, origin, options = {}) {
  const context = await browser.newContext({
    viewport: { width: 375, height: 812 },
    reducedMotion: "reduce",
    timezoneId: "Asia/Tokyo",
    colorScheme: options.colorScheme || "light"
  });
  const errors = [];
  context.on("page", (page) => page.on("pageerror", (e) => errors.push(e.message)));
  await context.route("**/*", async (route) => {
    const url = route.request().url();
    if (options.block && url.endsWith(options.block)) return route.abort();
    if (url.startsWith(origin) || url.startsWith("data:") || url.startsWith("blob:")) {
      return route.continue();
    }
    return route.abort();
  });
  const page = await context.newPage();
  return { context, page, errors };
}

test("BaseballDecode shows a notice when a data file cannot be loaded", async function () {
  const server = await startServer(ROOT);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  try {
    // data/ のファイルを1つ読めなくすると、知らせを出し空の一覧を出さない
    const { context, page, errors } = await openPage(browser, origin, {
      block: "/BaseballDecode/data/terms-pit.js"
    });
    try {
      await page.goto(origin + "/BaseballDecode/");
      await page.waitForTimeout(300);
      const notice = page.locator("#bd-load-error");
      assert.ok(await notice.isVisible(), "読みこめないときの知らせが見えていません");
      assert.ok((await notice.innerText()).includes(LOAD_ERROR),
        "知らせの文が違います");
      assert.equal(await page.locator("#cards-container article").count(), 0,
        "データが欠けているのに一覧が出ています");
      assert.deepEqual(errors, [], "データが読めないときにエラーで止まっています");
    } finally {
      await context.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
});

test("BaseballDecode shows the text without diagrams when diagrams.js cannot be loaded", async function () {
  const server = await startServer(ROOT);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  try {
    // 図のファイルを読めなくすると、図の欄を出さず本文は出す
    const { context, page, errors } = await openPage(browser, origin, {
      block: "/BaseballDecode/diagrams.js"
    });
    try {
      await page.goto(origin + "/BaseballDecode/#bat-001");
      await page.waitForTimeout(300);
      assert.ok(await page.locator("#detail-modal").isVisible(),
        "図が読めないときに詳細が開きません");
      assert.equal(await page.locator("#modal-title").innerText(), "「体がひらく」");
      assert.ok((await page.locator("#modal-translation").innerText()).length > 0,
        "図が読めないときに本文が出ていません");
      assert.ok(!(await page.locator("#modal-diagram-section").isVisible()),
        "図が読めないのに図の欄が出ています");
      assert.ok(!(await page.locator("#bd-load-error").isVisible()),
        "図だけが読めないときに読みこみ失敗の知らせが出ています");
      assert.deepEqual(errors, [], "図が読めないときにエラーで止まっています");
    } finally {
      await context.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
});

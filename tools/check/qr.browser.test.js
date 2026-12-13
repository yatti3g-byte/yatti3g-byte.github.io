// QRコードの共通部品 shared/qr.v1.js（window.DTQR）を使う各アプリの画像確認。
// TapScore の画像、CoachSync のA4出力、FormNote 3言語の共有画像の帯について、
// 部品あり（DTQR.matrix）と部品なし（今の qrMatrix の予備）で
// 画像が1点も違わないことを確かめる。
// main と並べた比較（5場面×3条件、バイト単位で一致）はPR作成時に実施した。
import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");

async function newPage(browser, origin, partAbsent) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    reducedMotion: "reduce"
  });
  const errors = [];
  context.on("page", (page) => page.on("pageerror", (e) => errors.push(e.message)));
  await context.route("**/*", async (route) => {
    const url = route.request().url();
    if (partAbsent && url.endsWith("/shared/qr.v1.js")) {
      // 部品が読み込めない状態（予備の qrMatrix で動くこと）
      return route.fulfill({ status: 200, contentType: "text/javascript", body: "" });
    }
    if (url.startsWith(origin) || url.startsWith("data:") || url.startsWith("blob:")) return route.continue();
    return route.abort();
  });
  const page = await context.newPage();
  return { context, page, errors };
}

async function tapScoreImage(browser, origin, partAbsent) {
  const { context, page, errors } = await newPage(browser, origin, partAbsent);
  try {
    await page.goto(origin + "/TapScore/");
    await page.waitForTimeout(400);
    await page.locator('[data-act="demo"]').click();
    await page.evaluate(() => { if (typeof tourEnd === "function") tourEnd(); });
    const dataUrl = await page.evaluate(async () => {
      const id = Object.keys(games)[0];
      ui.gid = id; ui.view = "game"; render();
      await buildImage();
      const blob = await (await fetch(ui.img.url)).blob();
      return await new Promise((res) => {
        const fr = new FileReader();
        fr.onload = () => res(fr.result);
        fr.readAsDataURL(blob);
      });
    });
    const hasDTQR = await page.evaluate(() => typeof window.DTQR !== "undefined");
    return { buf: Buffer.from(dataUrl.split(",")[1], "base64"), hasDTQR, errors };
  } finally { await context.close(); }
}

async function coachSyncA4(browser, origin, partAbsent) {
  const { context, page, errors } = await newPage(browser, origin, partAbsent);
  try {
    await page.goto(origin + "/CoachSync/");
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(400);
    await page.evaluate(() => openBriefingModal());
    await page.waitForTimeout(300);
    await page.evaluate(async () => { await document.fonts.ready; });
    const buf = await page.locator("#briefing-sheet").screenshot();
    const hasDTQR = await page.evaluate(() => typeof window.DTQR !== "undefined");
    return { buf, hasDTQR, errors };
  } finally { await context.close(); }
}

async function formNoteBand(browser, origin, partAbsent, langDir) {
  const { context, page, errors } = await newPage(browser, origin, partAbsent);
  try {
    await page.goto(origin + "/" + langDir + "/");
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(300);
    const dataUrl = await page.evaluate(() => {
      const o = document.createElement("canvas");
      o.width = 800; o.height = 600;
      const x = o.getContext("2d");
      const g = x.createLinearGradient(0, 0, 800, 600);
      g.addColorStop(0, "#7fb592"); g.addColorStop(1, "#2f7d4f");
      x.fillStyle = g; x.fillRect(0, 0, 800, 600);
      x.fillStyle = "#ffffff"; x.font = "bold 48px sans-serif";
      x.fillText("FormNote", 40, 90);
      x.fillStyle = "#ffd23f";
      x.beginPath(); x.arc(650, 180, 70, 0, Math.PI * 2); x.fill();
      return withCredit(o).toDataURL("image/png");
    });
    const hasDTQR = await page.evaluate(() => typeof window.DTQR !== "undefined");
    return { buf: Buffer.from(dataUrl.split(",")[1], "base64"), hasDTQR, errors };
  } finally { await context.close(); }
}

const SCENES = [
  { name: "TapScore の画像", run: (browser, origin, absent) => tapScoreImage(browser, origin, absent) },
  { name: "CoachSync のA4出力", run: (browser, origin, absent) => coachSyncA4(browser, origin, absent) },
  { name: "FormNote (ja) の共有画像の帯", run: (browser, origin, absent) => formNoteBand(browser, origin, absent, "form-note") },
  { name: "FormNote (en) の共有画像の帯", run: (browser, origin, absent) => formNoteBand(browser, origin, absent, "form-note-en") },
  { name: "FormNote (es) の共有画像の帯", run: (browser, origin, absent) => formNoteBand(browser, origin, absent, "form-note-es") }
];

test("QR band images are identical with and without shared/qr.v1.js", async function () {
  const server = await startServer(ROOT);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  try {
    for (const scene of SCENES) {
      const withPart = await scene.run(browser, origin, false);
      const noPart = await scene.run(browser, origin, true);
      assert.equal(withPart.hasDTQR, true, scene.name + ": DTQR が読み込まれていません");
      assert.equal(noPart.hasDTQR, false, scene.name + ": 部品なしの状態になっていません");
      assert.deepEqual(withPart.errors, [], scene.name + "（部品あり）でエラーがあります");
      assert.deepEqual(noPart.errors, [], scene.name + "（部品なし）でエラーがあります");
      assert.ok(
        withPart.buf.equals(noPart.buf),
        scene.name + ": 部品ありと部品なしで画像が違います"
      );
    }
  } finally {
    await browser.close();
    server.close();
  }
});

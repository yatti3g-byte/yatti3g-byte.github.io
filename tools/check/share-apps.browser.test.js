// TapScorebook・ShotFind の共有・コピー（shared/share.v1.js = DTShare）の確認。
// PR #54 で main と並べて比べた22場面（TapScorebook 12件・ShotFind 10件）を、
// 変更後の挙動そのものを確かめるテストとして残す。
// 場面：共有の成功／閉じた／失敗／共有なし／コピーの失敗 × 部品あり・部品なし。
import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8Xw8AAwMCAO+ip1sAAAAASUVORK5CYII=",
  "base64"
);
// ShotFind の顔認識ライブラリ（CDN）の代わり。写真1枚が選ばれる状態にする
const FAKE_HUMAN = `window.Human = { Human: class {
  constructor() { this.match = { similarity: () => 0.99 }; }
  async load() {}
  async detect() { return { face: [{ embedding: [1, 0], box: [10, 10, 50, 50] }] }; }
} };`;

// scenario: { share: 'ok'|'abort'|'fail'|'none', canShare: true|false|'none',
//             clipboard: 'ok'|'fail', exec: true|false }
function stubScript(scenario) {
  return `
    window.__calls = { share: [], canShare: [], clipboard: [], exec: [] };
    try { localStorage.setItem('shotfind-tour', '"1"'); } catch (e) {}
    const describe = (data) => {
      const out = {};
      for (const key of ['title', 'text', 'url']) if (data && data[key] !== undefined) out[key] = data[key];
      if (data && data.files !== undefined) {
        out.files = Array.from(data.files).map(f => ({ name: f.name, size: f.size, type: f.type }));
      }
      return out;
    };
    const scenario = ${JSON.stringify(scenario)};
    const define = (obj, key, value) => Object.defineProperty(obj, key, { value, configurable: true, writable: true });
    if (scenario.share === 'none') {
      define(navigator, 'share', undefined);
    } else {
      define(navigator, 'share', (data) => {
        window.__calls.share.push(describe(data));
        if (scenario.share === 'abort') {
          const e = new Error('Share canceled'); e.name = 'AbortError'; return Promise.reject(e);
        }
        if (scenario.share === 'fail') return Promise.reject(new Error('English boom'));
        return Promise.resolve();
      });
    }
    if (scenario.canShare === 'none') {
      define(navigator, 'canShare', undefined);
    } else {
      define(navigator, 'canShare', (data) => {
        window.__calls.canShare.push(describe(data));
        return scenario.canShare === true;
      });
    }
    define(navigator, 'clipboard', {
      writeText: (text) => {
        window.__calls.clipboard.push(text);
        return scenario.clipboard === 'fail'
          ? Promise.reject(new Error('clipboard denied'))
          : Promise.resolve();
      }
    });
    define(document, 'execCommand', (command) => {
      window.__calls.exec.push(command);
      return scenario.exec !== false;
    });
  `;
}

async function newPage(browser, origin, scenario, partAbsent) {
  const context = await browser.newContext({
    viewport: { width: 375, height: 844 },
    acceptDownloads: true,
    serviceWorkers: "block"
  });
  const page = await context.newPage();
  const errors = [];
  const downloads = [];
  page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
  page.on("download", async (download) => {
    downloads.push(download.suggestedFilename());
    await download.cancel().catch(() => {});
  });
  await page.addInitScript(stubScript(scenario));
  await page.route("**/*", async (route) => {
    const url = route.request().url();
    if (partAbsent && url.endsWith("/shared/share.v1.js")) {
      // 部品が読み込めない状態（予備の処理で動くこと）
      return route.fulfill({ status: 200, contentType: "text/javascript", body: "" });
    }
    if (url === origin + "/ShotFind/") {
      // 偽の Human ライブラリを使うため、SRI の integrity だけ外す
      const response = await route.fetch();
      const body = (await response.text()).replace(/ integrity="[^"]*"/, "");
      return route.fulfill({ response, body });
    }
    if (url.includes("cdn.jsdelivr.net") && url.includes("human")) {
      return route.fulfill({ status: 200, contentType: "text/javascript", body: FAKE_HUMAN });
    }
    if (url.startsWith(origin)) return route.continue();
    return route.abort();
  });
  return { context, page, errors, downloads };
}

async function runTapScorebook(browser, origin, scenario, partAbsent) {
  const { context, page, errors, downloads } = await newPage(browser, origin, scenario, partAbsent);
  try {
    await page.goto(origin + "/TapScorebook/#infield-hit");
    await page.waitForLoadState("domcontentloaded");
    await page.locator("#modalShareBtn").click();
    await page.waitForTimeout(400);
    const result = await page.evaluate(() => ({
      calls: window.__calls,
      msg: document.getElementById("modalShareMsg").textContent,
      shareText: (document.querySelector("#modalShareMsg .share-text") || {}).textContent || null,
      selection: String(window.getSelection() || ""),
      hasDTShare: typeof window.DTShare !== "undefined"
    }));
    return { ...result, errors, downloads };
  } finally {
    await context.close();
  }
}

async function runShotFind(browser, origin, scenario, partAbsent) {
  const { context, page, errors, downloads } = await newPage(browser, origin, scenario, partAbsent);
  try {
    await page.goto(origin + "/ShotFind/");
    await page.waitForLoadState("domcontentloaded");
    await page.locator("#refInput").setInputFiles({ name: "ref.png", mimeType: "image/png", buffer: PNG });
    await page.waitForFunction(() => document.getElementById("status").textContent.includes("顔写真を読み込みました"));
    await page.locator("#poolInput").setInputFiles({ name: "game1.png", mimeType: "image/png", buffer: PNG });
    await page.locator("#run").click();
    await page.waitForFunction(() => document.getElementById("status").textContent.includes("調べました"));
    const statusBefore = await page.locator("#status").textContent();
    await page.locator("#share").click();
    await page.waitForTimeout(700);
    const result = await page.evaluate(() => ({
      calls: window.__calls,
      status: document.getElementById("status").textContent,
      hasDTShare: typeof window.DTShare !== "undefined"
    }));
    return { ...result, statusBefore, errors, downloads };
  } finally {
    await context.close();
  }
}

const PLAY_URL = "https://yatti3g-byte.github.io/TapScorebook/#infield-hit";
const COPIED_MSG = "リンクをコピーしました。LINEなどに貼り付けて送れます。";
const COPY_FAILED_MSG = "コピーできませんでした。下の文を長押ししてコピーしてください。";

// TapScorebook 6場面 × 部品あり・なし = 12件
const tapScenarios = [
  ["共有の成功", { share: "ok", canShare: true, clipboard: "ok", exec: true },
    { shareCalls: 1, clipboard: false, msg: "" }],
  ["共有を閉じた", { share: "abort", canShare: true, clipboard: "ok", exec: true },
    { shareCalls: 1, clipboard: false, msg: "" }],
  ["共有の失敗→コピーの成功", { share: "fail", canShare: true, clipboard: "ok", exec: true },
    { shareCalls: 1, clipboard: true, msg: COPIED_MSG }],
  ["共有なし→コピーの成功", { share: "none", canShare: "none", clipboard: "ok", exec: true },
    { shareCalls: 0, clipboard: true, msg: COPIED_MSG }],
  ["共有なし→コピーの失敗", { share: "none", canShare: "none", clipboard: "fail", exec: false },
    { shareCalls: 0, clipboard: true, msgPrefix: COPY_FAILED_MSG, copyFailed: true }],
  ["共有の失敗→コピーの失敗", { share: "fail", canShare: true, clipboard: "fail", exec: false },
    { shareCalls: 1, clipboard: true, msgPrefix: COPY_FAILED_MSG, copyFailed: true }]
];

// ShotFind 5場面 × 部品あり・なし = 10件
const SAVE_MSG = "この端末では直接送れないため、保存します。保存した写真をLINEから送ってください。";
const shotScenarios = [
  ["共有の成功", { share: "ok", canShare: true, clipboard: "ok", exec: true },
    { shareCalls: 1, status: "unchanged", downloads: [] }],
  ["共有を閉じた", { share: "abort", canShare: true, clipboard: "ok", exec: true },
    { shareCalls: 1, status: "unchanged", downloads: [] }],
  ["共有の失敗", { share: "fail", canShare: true, clipboard: "ok", exec: true },
    { shareCalls: 1, status: "送れませんでした。もう一度お試しください。", downloads: [] }],
  ["canShareがfalse→保存", { share: "ok", canShare: false, clipboard: "ok", exec: true },
    { shareCalls: 0, status: SAVE_MSG, downloads: ["game1.png"] }],
  ["canShareなし→保存", { share: "ok", canShare: "none", clipboard: "ok", exec: true },
    { shareCalls: 0, status: SAVE_MSG, downloads: ["game1.png"] }]
];

test("TapScorebook・ShotFind の共有・コピーが DTShare と予備処理の両方で今までどおり動く", { timeout: 5 * 60 * 1000 }, async function () {
  const server = await startServer(ROOT);
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch();
  let scenes = 0;
  try {
    for (const [name, scenario, expected] of tapScenarios) {
      for (const partAbsent of [false, true]) {
        const label = `TapScorebook ${name}（部品${partAbsent ? "なし" : "あり"}）`;
        const r = await runTapScorebook(browser, origin, scenario, partAbsent);
        scenes++;
        assert.equal(r.hasDTShare, !partAbsent, label);
        assert.deepEqual(r.errors, [], label);
        assert.deepEqual(r.downloads, [], label);
        assert.equal(r.calls.share.length, expected.shareCalls, label);
        if (expected.shareCalls) {
          assert.equal(r.calls.share[0].url, PLAY_URL, label);
          assert.ok(r.calls.share[0].title, label);
        }
        if (expected.clipboard) {
          assert.equal(r.calls.clipboard.length, 1, label);
          const [title, url] = r.calls.clipboard[0].split("\n");
          assert.ok(title, label);
          assert.equal(url, PLAY_URL, label);
          if (expected.shareCalls) assert.equal(title, r.calls.share[0].title, label);
        } else {
          assert.deepEqual(r.calls.clipboard, [], label);
        }
        if (expected.msg !== undefined) assert.equal(r.msg, expected.msg, label);
        if (expected.msgPrefix) {
          assert.ok(r.msg.startsWith(expected.msgPrefix), `${label}: ${r.msg}`);
          assert.equal(r.shareText, r.calls.clipboard[0], label);
          if (!partAbsent) {
            // 部品ありのコピー失敗時は、文が選ばれたまま残る（長押しでコピーできる）
            assert.equal(r.selection, r.shareText, label);
            // 部品は clipboard の書き込みに失敗したら textarea でも試す
            assert.deepEqual(r.calls.exec, ["copy"], label);
          }
        }
      }
    }

    for (const [name, scenario, expected] of shotScenarios) {
      for (const partAbsent of [false, true]) {
        const label = `ShotFind ${name}（部品${partAbsent ? "なし" : "あり"}）`;
        const r = await runShotFind(browser, origin, scenario, partAbsent);
        scenes++;
        assert.equal(r.hasDTShare, !partAbsent, label);
        assert.deepEqual(r.errors, [], label);
        assert.equal(r.calls.share.length, expected.shareCalls, label);
        if (expected.shareCalls) {
          assert.deepEqual(r.calls.share[0].files,
            [{ name: "game1.png", size: PNG.length, type: "image/png" }], label);
        }
        assert.equal(r.status, expected.status === "unchanged" ? r.statusBefore : expected.status, label);
        assert.deepEqual(r.downloads, expected.downloads, label);
      }
    }

    assert.equal(scenes, 22, "比べる場面の数が22件でない");
    console.log(`TapScorebook・ShotFind: ${scenes} scenes (12 + 10); share/copy behavior as expected.`);
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
});

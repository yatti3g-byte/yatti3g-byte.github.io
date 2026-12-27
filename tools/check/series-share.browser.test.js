// フッターの紹介ボタン（shared/series.js）の共有・コピーの確認。
// 共有・コピーは shared/share.v1.js（DTShare）を使い、読み込めないときは
// 従来処理で動く。場面：共有の成功／閉じた／失敗／共有なし／コピーの失敗
// × 部品あり・部品なし。共有の本文（text）に URL を入れず、コピーする文は
// 本文＋改行＋URL であること、共有がボタンを押した流れの中で始まることも見る。
import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const COPIED_MSG = "コピーしました。LINEなどに貼り付けて送れます。";
const COPY_FAILED_MSG = "コピーできませんでした。下の文を長押ししてコピーしてください。";

// scenario: { share: 'ok'|'abort'|'fail'|'throw'|'none',
//             clipboard: 'ok'|'fail', exec: true|false }
function stubScript(scenario) {
  return `
    window.__calls = { order: [], share: [], clipboard: [], exec: [] };
    const scenario = ${JSON.stringify(scenario)};
    const define = (obj, key, value) => Object.defineProperty(obj, key, { value, configurable: true, writable: true });
    if (scenario.share === 'none') {
      define(navigator, 'share', undefined);
    } else {
      define(navigator, 'share', (data) => {
        window.__calls.order.push('share');
        window.__calls.share.push({ title: data.title, text: data.text, url: data.url });
        if (scenario.share === 'throw') throw new Error('sync boom');
        if (scenario.share === 'abort') {
          const e = new Error('Share canceled'); e.name = 'AbortError'; return Promise.reject(e);
        }
        if (scenario.share === 'fail') return Promise.reject(new Error('English boom'));
        return Promise.resolve();
      });
    }
    define(navigator, 'clipboard', {
      writeText: (text) => {
        window.__calls.order.push('clipboard');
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

async function runScene(browser, origin, path, scenario, partAbsent) {
  const context = await browser.newContext({
    viewport: { width: 375, height: 844 },
    serviceWorkers: "block"
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
  await page.addInitScript(stubScript(scenario));
  await page.route("**/*", async (route) => {
    const url = route.request().url();
    if (partAbsent && url.endsWith("/shared/share.v1.js")) {
      // 部品が読み込めない状態（予備の処理で動くこと）
      return route.fulfill({ status: 200, contentType: "text/javascript", body: "" });
    }
    if (url.startsWith(origin) || url.startsWith("data:") || url.startsWith("blob:")) {
      return route.continue();
    }
    return route.abort();
  });
  try {
    await page.goto(origin + path);
    await page.waitForSelector("[data-dt-share]");
    // ボタンを押した流れの中で共有が始まること（click の直後に呼出済み）
    const syncCalls = await page.evaluate(() => {
      document.querySelector("[data-dt-share]").click();
      return window.__calls.order.slice();
    });
    await page.waitForTimeout(400);
    const result = await page.evaluate(() => ({
      calls: window.__calls,
      label: document.querySelector("[data-dt-share]").textContent,
      msg: document.querySelector(".dt-share-msg").textContent,
      shareText: (document.querySelector(".dt-share-msg .dt-share-text") || {}).textContent || null,
      hasDTShare: typeof window.DTShare !== "undefined"
    }));
    return { ...result, syncCalls, errors };
  } finally {
    await context.close();
  }
}

// ポータル（シリーズ紹介）8場面 × 部品あり・なし
const portalScenarios = [
  ["共有の成功", { share: "ok", clipboard: "ok", exec: true },
    { shareCalls: 1, clipboard: false, msg: "" }],
  ["共有を閉じた", { share: "abort", clipboard: "ok", exec: true },
    { shareCalls: 1, clipboard: false, msg: "" }],
  ["共有の失敗→コピーの成功", { share: "fail", clipboard: "ok", exec: true },
    { shareCalls: 1, clipboard: true, msg: COPIED_MSG }],
  ["共有が同期的に失敗→コピーの成功", { share: "throw", clipboard: "ok", exec: true },
    { shareCalls: 1, clipboard: true, msg: COPIED_MSG }],
  ["共有なし→コピーの成功", { share: "none", clipboard: "ok", exec: true },
    { shareCalls: 0, clipboard: true, msg: COPIED_MSG }],
  ["共有なし→コピーの失敗", { share: "none", clipboard: "fail", exec: false },
    { shareCalls: 0, clipboard: true, msgPrefix: COPY_FAILED_MSG, copyFailed: true }],
  ["共有の失敗→コピーの失敗", { share: "fail", clipboard: "fail", exec: false },
    { shareCalls: 1, clipboard: true, msgPrefix: COPY_FAILED_MSG, copyFailed: true }],
  // clipboard が失敗しても、部品ありでは textarea でも試す（部品なしは従来どおり失敗の文）
  ["共有なし→clipboard失敗・textarea成功", { share: "none", clipboard: "fail", exec: true },
    { shareCalls: 0, clipboard: true, msgByPart: [COPIED_MSG, COPY_FAILED_MSG] }]
];

test("紹介ボタンの共有・コピーが DTShare と予備処理の両方で今までどおり動く", { timeout: 5 * 60 * 1000 }, async function () {
  const server = await startServer(ROOT);
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch();
  let scenes = 0;
  try {
    // ポータルと DugoutTools の専用ページは、どちらも専用ページの URL を送る
    for (const seriesPage of ["/", "/DugoutTools/"]) for (const [name, scenario, expected] of portalScenarios) {
      for (const partAbsent of [false, true]) {
        const label = `${seriesPage} ${name}（部品${partAbsent ? "なし" : "あり"}）`;
        const r = await runScene(browser, origin, seriesPage, scenario, partAbsent);
        scenes++;
        assert.equal(r.hasDTShare, !partAbsent, label);
        assert.deepEqual(r.errors, [], label);
        assert.equal(r.label, "📣 DugoutToolsを紹介する", label);
        assert.equal(r.calls.share.length, expected.shareCalls, label);
        if (expected.shareCalls) {
          // 共有は click の流れの中で始まり、本文に URL は入らない
          assert.deepEqual(r.syncCalls, ["share"], label);
          assert.equal(r.calls.share[0].title, "DugoutTools", label);
          assert.equal(r.calls.share[0].url, "https://yatti3g-byte.github.io/DugoutTools/", label);
          assert.ok(r.calls.share[0].text, label);
          assert.ok(!r.calls.share[0].text.includes("https://"), label);
        }
        if (expected.clipboard) {
          assert.equal(r.calls.clipboard.length, 1, label);
          // 共有なしのときは、コピーも click の流れの中で始まる
          if (!expected.shareCalls) assert.deepEqual(r.syncCalls, ["clipboard"], label);
          const [text, url] = r.calls.clipboard[0].split("\n");
          assert.ok(text, label);
          assert.equal(url, "https://yatti3g-byte.github.io/DugoutTools/", label);
          if (expected.shareCalls) {
            assert.equal(text, r.calls.share[0].text, label);
            // コピーは共有の結果（失敗）を受けてから。共有と同時には始めない
            assert.deepEqual(r.calls.order, ["share", "clipboard"], label);
          }
        } else {
          assert.deepEqual(r.calls.clipboard, [], label);
        }
        const msg = expected.msgByPart ? expected.msgByPart[partAbsent ? 1 : 0] : expected.msg;
        if (msg !== undefined) {
          if (expected.msgByPart && partAbsent) {
            assert.ok(r.msg.startsWith(msg), `${label}: ${r.msg}`);
            assert.equal(r.shareText, r.calls.clipboard[0], label);
          } else {
            assert.equal(r.msg, msg, label);
          }
        }
        if (expected.msgPrefix) {
          assert.ok(r.msg.startsWith(expected.msgPrefix), `${label}: ${r.msg}`);
          assert.equal(r.shareText, r.calls.clipboard[0], label);
          if (!partAbsent) {
            // 部品は clipboard の書き込みに失敗したら textarea でも試す
            assert.deepEqual(r.calls.exec, ["copy"], label);
          } else {
            assert.deepEqual(r.calls.exec, [], label);
          }
        }
      }
    }

    // アプリのページ（そのアプリの名前・一言説明・公開URLを送る）
    for (const [name, scenario, expected] of [
      ["共有の成功", { share: "ok", clipboard: "ok", exec: true },
        { shareCalls: 1, clipboard: false, msg: "" }],
      ["共有なし→コピーの成功", { share: "none", clipboard: "ok", exec: true },
        { shareCalls: 0, clipboard: true, msg: COPIED_MSG }]
    ]) {
      for (const partAbsent of [false, true]) {
        const label = `BaseballDecode ${name}（部品${partAbsent ? "なし" : "あり"}）`;
        const r = await runScene(browser, origin, "/BaseballDecode/", scenario, partAbsent);
        scenes++;
        assert.equal(r.hasDTShare, !partAbsent, label);
        assert.deepEqual(r.errors, [], label);
        assert.equal(r.label, "📣 このアプリを紹介する", label);
        assert.equal(r.calls.share.length, expected.shareCalls, label);
        if (expected.shareCalls) {
          assert.deepEqual(r.syncCalls, ["share"], label);
          assert.equal(r.calls.share[0].title, "BaseballDecode", label);
          assert.equal(r.calls.share[0].url, "https://yatti3g-byte.github.io/BaseballDecode/", label);
          assert.ok(r.calls.share[0].text.startsWith("BaseballDecode："), label);
          assert.ok(!r.calls.share[0].text.includes("https://"), label);
        }
        if (expected.clipboard) {
          assert.equal(r.calls.clipboard.length, 1, label);
          const [text, url] = r.calls.clipboard[0].split("\n");
          assert.ok(text.startsWith("BaseballDecode："), label);
          assert.equal(url, "https://yatti3g-byte.github.io/BaseballDecode/", label);
        } else {
          assert.deepEqual(r.calls.clipboard, [], label);
        }
        assert.equal(r.msg, expected.msg, label);
      }
    }

    // 英語版のページ（文言はその言語のまま）
    const en = await runScene(browser, origin, "/form-note-en/",
      { share: "none", clipboard: "ok", exec: true }, false);
    scenes++;
    assert.deepEqual(en.errors, [], "FormNote en");
    assert.equal(en.label, "📣 Share this app", "FormNote en");
    assert.equal(en.calls.clipboard.length, 1, "FormNote en");
    assert.ok(en.calls.clipboard[0].endsWith("\nhttps://yatti3g-byte.github.io/form-note-en/"), "FormNote en");
    assert.equal(en.msg, "Copied. You can paste it into any message.", "FormNote en");

    console.log(`series share: ${scenes} scenes; share/copy behavior as expected.`);
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
});

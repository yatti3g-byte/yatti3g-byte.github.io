// AI相談の送信（「質問文をコピーして、AIアプリに送る」）の共有・コピーの確認。
// PR #55 で main と並べて比べた70場面（TapScore 15件・PitchCount 12件・
// FormNote 32件・CoachSync 11件）を、変更後の挙動そのものを確かめるテストとして残す。
// 場面：共有できた／閉じた／共有が失敗した／共有がない端末／コピーが失敗した／
// 部品なし。TapScore はタッチ端末とパソコン、PitchCount は iframe の中も含む。
// CoachSync は、コピーを先に始め（await しない）そのすぐあとに共有を始める順と、
// 共有が失敗したときの文（共有がない端末と同じ文）を確かめる。
import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const QUESTION = "QUESTION TEXT\nsecond line";
const CHATGPT_URL = "https://chatgpt.com/#?q=" + encodeURIComponent(QUESTION);

// scenario: { share: 'ok'|'abort'|'fail'|'none', canShare: true|false|'none',
//             clipboard: 'ok'|'fail'|'hang', exec: true|false, open: 'null' }
function stubScript(scenario) {
  return `
    window.__calls = { share: [], canShare: [], clipboard: [], exec: [], open: [], order: [] };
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
        window.__calls.order.push('share');
        window.__calls.share.push(describe(data));
        if (scenario.share === 'abort') {
          const e = new Error('Share canceled'); e.name = 'AbortError'; return Promise.reject(e);
        }
        if (scenario.share === 'fail') return Promise.reject(new Error('English boom'));
        if (data && data.files && scenario.canShare === false) return Promise.reject(new TypeError('files not supported'));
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
        window.__calls.order.push('clipboard');
        window.__calls.clipboard.push(text);
        if (scenario.clipboard === 'hang') return new Promise(() => {});
        return scenario.clipboard === 'fail'
          ? Promise.reject(new Error('clipboard denied'))
          : Promise.resolve();
      }
    });
    define(document, 'execCommand', (command) => {
      window.__calls.order.push('exec');
      window.__calls.exec.push(command);
      return scenario.exec !== false;
    });
    define(window, 'open', (url) => {
      window.__calls.order.push('open');
      window.__calls.open.push(url);
      return scenario.open === 'null' ? null : { opener: 'x' };
    });
  `;
}

async function newContext(browser, origin, scenario, partAbsent, opts = {}) {
  const context = await browser.newContext({
    viewport: opts.desktop ? { width: 1280, height: 900 } : { width: 375, height: 844 },
    hasTouch: !!opts.touch,
    isMobile: !!opts.touch,
    serviceWorkers: "block"
  });
  const errors = [];
  context.on("page", (page) => page.on("pageerror", (e) => errors.push(e.message)));
  await context.addInitScript(stubScript(scenario));
  await context.route("**/*", async (route) => {
    const url = route.request().url();
    if (partAbsent && url.endsWith("/shared/share.v1.js")) {
      // 部品が読み込めない状態（予備の処理で動くこと）
      return route.fulfill({ status: 200, contentType: "text/javascript", body: "" });
    }
    if (url === origin + "/__iframe.html") {
      return route.fulfill({ status: 200, contentType: "text/html",
        body: `<iframe src="${origin}/PitchCount/" style="width:375px;height:844px"></iframe>` });
    }
    if (url.startsWith(origin) || url.startsWith("data:") || url.startsWith("blob:")) return route.continue();
    return route.abort();
  });
  return { context, errors };
}

function collect(page, msgSelector) {
  return page.evaluate((sel) => ({
    calls: window.__calls,
    msg: sel ? (document.querySelector(sel) || {}).textContent ?? null : null,
    hasDTShare: typeof window.DTShare !== "undefined"
  }), msgSelector);
}

// ---------- TapScore ----------
async function runTapScore(browser, origin, scenario, partAbsent, opts) {
  const { context, errors } = await newContext(browser, origin, scenario, partAbsent, opts);
  const page = await context.newPage();
  try {
    await page.goto(origin + "/TapScore/");
    await page.locator('[data-act="demo"]').click();
    await page.evaluate(() => { if (typeof tourEnd === "function") tourEnd(); });
    await page.locator('[data-act="cq-send"]').waitFor();
    await page.locator("#cq-text").fill(QUESTION);
    await page.locator('[data-act="cq-send"]').click();
    await page.waitForTimeout(450);
    return { ...(await collect(page, ".consult .aimsg")), errors };
  } finally { await context.close(); }
}

// ---------- PitchCount ----------
async function runPitchCount(browser, origin, scenario, partAbsent, opts = {}) {
  const { context, errors } = await newContext(browser, origin, scenario, partAbsent, opts);
  const page = await context.newPage();
  try {
    let frame = page;
    if (opts.iframe) {
      await page.goto(origin + "/__iframe.html");
      const handle = await page.locator("iframe").elementHandle();
      frame = await handle.contentFrame();
      await frame.waitForLoadState("domcontentloaded");
    } else {
      await page.goto(origin + "/PitchCount/");
    }
    await frame.locator('[data-act="rule"]').first().click();
    await frame.locator('[data-act="tour"]').click();
    await frame.locator('[data-act="tend"]').click();
    await frame.locator('[data-act="cqsend"]').waitFor();
    await frame.locator("#cq-text").fill(QUESTION);
    await frame.locator('[data-act="cqsend"]').click();
    await page.waitForTimeout(450);
    const result = await frame.evaluate(() => ({
      calls: window.__calls,
      msg: (document.querySelector(".consult .aimsg") || {}).textContent ?? null,
      hasDTShare: typeof window.DTShare !== "undefined"
    }));
    return { ...result, errors };
  } finally { await context.close(); }
}

// ---------- FormNote ----------
async function runFormNote(browser, origin, scenario, partAbsent, langDir, withImage) {
  const { context, errors } = await newContext(browser, origin, scenario, partAbsent, { touch: true });
  const page = await context.newPage();
  try {
    await page.goto(origin + "/" + langDir + "/");
    await page.waitForLoadState("domcontentloaded");
    await page.evaluate(({ q, withImage }) => {
      document.getElementById("snapbox").hidden = false;
      document.getElementById("aipanel").hidden = false;
      document.getElementById("aitext").value = q;
      // 画像があるときだけ共有する、という従来の条件を再現する
      shareFile = withImage ? new File(["img"], "form-note.png", { type: "image/png" }) : null;
    }, { q: QUESTION, withImage });
    await page.locator("#aisend").click();
    await page.waitForTimeout(450);
    const result = await page.evaluate(() => {
      const ta = document.getElementById("aitext");
      return {
        calls: window.__calls,
        msg: document.getElementById("aimsg").textContent,
        selection: ta.selectionStart === 0 && ta.selectionEnd === ta.value.length ? "all" : `${ta.selectionStart}-${ta.selectionEnd}`,
        hasDTShare: typeof window.DTShare !== "undefined"
      };
    });
    return { ...result, errors };
  } finally { await context.close(); }
}

// ---------- CoachSync ----------
async function runCoachSync(browser, origin, scenario, partAbsent) {
  const { context, errors } = await newContext(browser, origin, scenario, partAbsent, { touch: true });
  const page = await context.newPage();
  try {
    await page.goto(origin + "/CoachSync/");
    await page.waitForLoadState("domcontentloaded");
    await page.locator(".cs-hai").click();
    await page.locator("#ai-text").waitFor({ state: "visible" });
    await page.locator("#ai-text").fill(QUESTION);
    // コピーと共有の「開始」の順を記録する。DTShare.copy は clipboard への
    // 書き込み自体は microtask で始めるため、navigator.clipboard.writeText の
    // 実呼び出し順ではなく、DTShare.copy / copyPlain の呼び出し開始と
    // DTShare.share / navigator.share の開始の順で確かめる。
    await page.evaluate(() => {
      if (window.DTShare) {
        const copy = window.DTShare.copy;
        const share = window.DTShare.share;
        window.DTShare.copy = (...args) => { window.__calls.order.push("copy-start"); return copy(...args); };
        window.DTShare.share = (...args) => { window.__calls.order.push("share-start"); return share(...args); };
      } else if (typeof copyPlain === "function") {
        const copy = copyPlain;
        window.copyPlain = (...args) => { window.__calls.order.push("copy-start"); return copy(...args); };
      }
    });
    await page.locator(".cs-ai-send").click();
    await page.waitForTimeout(550);
    const result = await page.evaluate(() => ({
      calls: window.__calls,
      msg: document.getElementById("ai-done").hidden ? null : document.getElementById("ai-done").textContent,
      toast: (document.querySelector("#toast-container > div:last-child") || {}).textContent ?? null,
      hasDTShare: typeof window.DTShare !== "undefined"
    }));
    return { ...result, errors };
  } finally { await context.close(); }
}

// ---------- 場面 ----------
const ok = { share: "ok", canShare: true, clipboard: "ok", exec: true };
const abort = { share: "abort", canShare: true, clipboard: "ok", exec: true };
const fail = { share: "fail", canShare: true, clipboard: "ok", exec: true };
const none = { share: "none", canShare: "none", clipboard: "ok", exec: true };
const failCopyFail = { share: "fail", canShare: true, clipboard: "fail", exec: false };
const okCopyFail = { share: "ok", canShare: true, clipboard: "fail", exec: false };
const abortCopyFail = { share: "abort", canShare: true, clipboard: "fail", exec: false };
const hang = { share: "ok", canShare: true, clipboard: "hang", exec: true };
const canShareFalse = { share: "ok", canShare: false, clipboard: "ok", exec: true };

// TapScore・PitchCount で共通の文
const MSG_SHARED = "質問文はコピー済みです。AIアプリに文章が入っていないときは、貼り付けてください。";
const MSG_CANCELLED = "質問文をコピーしました。";
const MSG_FAILED = "質問文をコピーしました。AIアプリに貼り付けてください。";
const MSG_FAILED_COPY_FAILED = "質問文を長押しでコピーして、AIアプリに貼り付けてください。";
const MSG_CHATGPT = "ChatGPTを開きました。質問文はコピー済みなので、文章が入っていないときは貼り付けてください。";
const MSG_NO_SHARE = "質問文をコピーしました。AIアプリ（ChatGPT・Claudeなど）に貼り付けてください。";
const MSG_NO_SHARE_COPY_FAILED = "質問文を選んでコピーし、AIアプリに貼り付けてください。";

const FORMNOTE_MSG = {
  "form-note": {
    shared: "質問文はコピー済みです。AIアプリで、画像といっしょに貼り付けてください。",
    cancelled: "質問文をコピーしました。",
    fallback: "質問文をコピーしました。上の画像を長押しして保存し、AIアプリで画像と質問文を貼り付けてください。",
    fallbackCopyFailed: "質問文を長押しでコピーし、上の画像を長押しで保存して、AIアプリに貼り付けてください。"
  },
  "form-note-en": {
    shared: "The question is copied. Paste it together with the image in your AI app.",
    cancelled: "The question is copied.",
    fallback: "The question is copied. Press and hold the image above to save it, then paste the image and the question in your AI app.",
    fallbackCopyFailed: "Press and hold the question to copy it, press and hold the image above to save it, then paste both into your AI app."
  },
  "form-note-es": {
    shared: "La pregunta está copiada. Pégala junto con la imagen en tu app de IA.",
    cancelled: "La pregunta está copiada.",
    fallback: "La pregunta está copiada. Mantén pulsada la imagen de arriba para guardarla y pega la imagen y la pregunta en tu app de IA.",
    fallbackCopyFailed: "Mantén pulsada la pregunta para copiarla, mantén pulsada la imagen de arriba para guardarla y pega ambas en tu app de IA."
  }
};

const COACH_MSG_SHARED = "質問文をコピーしました。共有の画面でAIアプリを選ぶか、AIアプリを開いて貼り付けて送ってください。";
const COACH_MSG_NO_SHARE = "質問文をコピーしました。AIアプリ（チャット）を開いて、入力欄に貼り付けて送ってください。";
const COACH_MSG_COPY_FAILED = "コピーできませんでした。上の質問文を長押し（PCはドラッグ）して選び、コピーしてください。";

test("AI相談の送信が DTShare と予備処理の両方で今までどおり動く（70場面）", { timeout: 10 * 60 * 1000 }, async function () {
  const server = await startServer(ROOT);
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch();
  let scenes = 0;
  const checkCommon = (r, label, partAbsent) => {
    scenes++;
    assert.equal(r.hasDTShare, !partAbsent, label);
    assert.deepEqual(r.errors, [], label);
    // どの場面でも、質問文のコピーは1回試みる
    assert.deepEqual(r.calls.clipboard, [QUESTION], label);
  };
  try {
    // TapScore タッチ端末（部品あり）8件
    for (const [name, sc, shareCalls, openCalls, msg] of [
      ["共有できた", ok, 1, 0, MSG_SHARED],
      ["閉じた", abort, 1, 0, MSG_CANCELLED],
      ["共有が失敗した", fail, 1, 0, MSG_FAILED],
      ["共有がない端末→ChatGPTを開く", none, 0, 1, MSG_CHATGPT],
      ["共有が失敗＋コピーが失敗した", failCopyFail, 1, 0, MSG_FAILED_COPY_FAILED],
      ["共有できた＋コピーが失敗した", okCopyFail, 1, 0, ""],
      ["閉じた＋コピーが失敗した", abortCopyFail, 1, 0, ""],
      ["コピーが終わらない間も共有が始まる", hang, 1, 0, ""]
    ]) {
      const label = `TapScore タッチ ${name}（部品あり）`;
      const r = await runTapScore(browser, origin, sc, false, { touch: true });
      checkCommon(r, label, false);
      assert.deepEqual(r.calls.share, shareCalls ? [{ text: QUESTION }] : [], label);
      assert.deepEqual(r.calls.open, openCalls ? [CHATGPT_URL] : [], label);
      assert.equal(r.msg, msg, label);
    }
    // TapScore パソコン（部品あり）4件
    for (const [name, sc, msg] of [
      ["ChatGPTを開く", ok, MSG_CHATGPT],
      ["ChatGPTを開けない", { ...ok, open: "null" }, MSG_FAILED],
      ["ChatGPTを開けない＋コピーが失敗した", { ...okCopyFail, open: "null" }, MSG_NO_SHARE_COPY_FAILED],
      ["共有がない端末でもChatGPTを開く", none, MSG_CHATGPT]
    ]) {
      const label = `TapScore パソコン ${name}（部品あり）`;
      const r = await runTapScore(browser, origin, sc, false, { desktop: true });
      checkCommon(r, label, false);
      assert.deepEqual(r.calls.share, [], label);
      assert.deepEqual(r.calls.open, [CHATGPT_URL], label);
      assert.equal(r.msg, msg, label);
    }
    // TapScore 部品なし 3件
    for (const [name, sc, opts, shareCalls, openCalls, msg] of [
      ["タッチ 共有できた", ok, { touch: true }, 1, 0, MSG_SHARED],
      ["タッチ 共有が失敗した", fail, { touch: true }, 1, 0, MSG_FAILED],
      ["パソコン ChatGPTを開く", ok, { desktop: true }, 0, 1, MSG_CHATGPT]
    ]) {
      const label = `TapScore ${name}（部品なし）`;
      const r = await runTapScore(browser, origin, sc, true, opts);
      checkCommon(r, label, true);
      assert.deepEqual(r.calls.share, shareCalls ? [{ text: QUESTION }] : [], label);
      assert.deepEqual(r.calls.open, openCalls ? [CHATGPT_URL] : [], label);
      assert.equal(r.msg, msg, label);
    }

    // PitchCount（部品あり）7件
    for (const [name, sc, shareCalls, msg] of [
      ["共有できた", ok, 1, MSG_SHARED],
      ["閉じた", abort, 1, MSG_CANCELLED],
      ["共有が失敗した", fail, 1, MSG_FAILED],
      ["共有がない端末", none, 0, MSG_NO_SHARE],
      ["共有が失敗＋コピーが失敗した", failCopyFail, 1, MSG_FAILED_COPY_FAILED],
      ["共有できた＋コピーが失敗した", okCopyFail, 1, ""],
      ["コピーが終わらない間も共有が始まる", hang, 1, ""]
    ]) {
      const label = `PitchCount ${name}（部品あり）`;
      const r = await runPitchCount(browser, origin, sc, false);
      checkCommon(r, label, false);
      assert.deepEqual(r.calls.share, shareCalls ? [{ text: QUESTION }] : [], label);
      assert.equal(r.msg, msg, label);
    }
    // PitchCount iframe の中（部品あり）2件：共有しない
    for (const [name, sc, msg] of [
      ["iframeの中では共有しない", ok, MSG_NO_SHARE],
      ["iframeの中＋コピーが失敗した", okCopyFail, MSG_NO_SHARE_COPY_FAILED]
    ]) {
      const label = `PitchCount ${name}（部品あり）`;
      const r = await runPitchCount(browser, origin, sc, false, { iframe: true });
      checkCommon(r, label, false);
      assert.deepEqual(r.calls.share, [], label);
      assert.equal(r.msg, msg, label);
    }
    // PitchCount 部品なし 3件
    for (const [name, sc, opts, shareCalls, msg] of [
      ["共有できた", ok, {}, 1, MSG_SHARED],
      ["共有が失敗した", fail, {}, 1, MSG_FAILED],
      ["iframeの中では共有しない", ok, { iframe: true }, 0, MSG_NO_SHARE]
    ]) {
      const label = `PitchCount ${name}（部品なし）`;
      const r = await runPitchCount(browser, origin, sc, true, opts);
      checkCommon(r, label, true);
      assert.deepEqual(r.calls.share, shareCalls ? [{ text: QUESTION }] : [], label);
      assert.equal(r.msg, msg, label);
    }

    // FormNote 3言語 × 9件（部品あり）= 27件
    for (const langDir of Object.keys(FORMNOTE_MSG)) {
      const m = FORMNOTE_MSG[langDir];
      for (const [name, sc, withImage, shareCalls, msg] of [
        ["画像あり 共有できた", ok, true, 1, m.shared],
        ["画像あり 閉じた", abort, true, 1, m.cancelled],
        ["画像あり 共有が失敗した", fail, true, 1, m.fallback],
        // canShare が false のときは DTShare が unsupported を返し、navigator.share を呼ばない
        ["画像あり canShareがfalse", canShareFalse, true, 0, m.fallback],
        ["画像あり 共有がない端末", none, true, 0, m.fallback],
        ["画像あり 共有が失敗＋コピーが失敗した", failCopyFail, true, 1, m.fallbackCopyFailed],
        ["画像あり 共有できた＋コピーが失敗した", okCopyFail, true, 1, ""],
        ["画像なし コピーだけ", ok, false, 0, m.fallback],
        ["画像なし コピーが失敗した", okCopyFail, false, 0, m.fallbackCopyFailed]
      ]) {
        const label = `FormNote ${langDir} ${name}（部品あり）`;
        const r = await runFormNote(browser, origin, sc, false, langDir, withImage);
        checkCommon(r, label, false);
        assert.deepEqual(r.calls.share, shareCalls
          ? [{ text: QUESTION, files: [{ name: "form-note.png", size: 3, type: "image/png" }] }]
          : [], label);
        assert.equal(r.msg, msg, label);
        if (sc.clipboard === "fail") {
          // コピーできなかったときは #aitext が選ばれたまま残る（長押しでコピーできる）
          assert.equal(r.selection, "all", label);
        }
      }
    }
    // FormNote 部品なし 5件
    for (const [langDir, name, sc, msg] of [
      ["form-note", "画像あり 共有できた", ok, FORMNOTE_MSG["form-note"].shared],
      ["form-note", "画像あり 共有が失敗した", fail, FORMNOTE_MSG["form-note"].fallback],
      ["form-note", "画像あり コピーが失敗した", failCopyFail, FORMNOTE_MSG["form-note"].fallbackCopyFailed],
      ["form-note-en", "画像あり 共有が失敗した", fail, FORMNOTE_MSG["form-note-en"].fallback],
      ["form-note-es", "画像あり 共有が失敗した", fail, FORMNOTE_MSG["form-note-es"].fallback]
    ]) {
      const label = `FormNote ${langDir} ${name}（部品なし）`;
      const r = await runFormNote(browser, origin, sc, true, langDir, true);
      checkCommon(r, label, true);
      assert.deepEqual(r.calls.share,
        [{ text: QUESTION, files: [{ name: "form-note.png", size: 3, type: "image/png" }] }], label);
      assert.equal(r.msg, msg, label);
    }

    // CoachSync（部品あり）7件＋コピー待ち1件、部品なし3件 = 11件
    // コピーを先に始め、そのすぐあとに共有を始める順を、開始の記録で確かめる
    const checkCoachOrder = (r, label, shareExpected) => {
      const order = r.calls.order;
      const copyStart = order.indexOf("copy-start");
      assert.ok(copyStart >= 0, `${label}: コピーが開始されていない (${order})`);
      if (shareExpected) {
        const shareStart = order.indexOf("share-start") >= 0
          ? order.indexOf("share-start") : order.indexOf("share");
        assert.ok(shareStart > copyStart,
          `${label}: コピーが共有より先に呼ばれていない (${order})`);
      }
    };
    for (const [name, sc, msg, toast] of [
      ["共有できた", ok, COACH_MSG_SHARED, "質問文をコピーしました"],
      ["閉じた", abort, COACH_MSG_SHARED, "質問文をコピーしました"],
      // 意図的変更：共有が失敗したときは、共有がない端末と同じ文
      ["共有が失敗した（意図的変更：文）", fail, COACH_MSG_NO_SHARE, "質問文をコピーしました"],
      ["共有がない端末", none, COACH_MSG_NO_SHARE, "質問文をコピーしました"],
      ["コピーが失敗した＋共有できた", okCopyFail, COACH_MSG_COPY_FAILED, "コピーできませんでした。質問文を選んでコピーしてください"],
      ["コピーが失敗した＋共有が失敗した", failCopyFail, COACH_MSG_COPY_FAILED, "コピーできませんでした。質問文を選んでコピーしてください"],
      ["コピーが失敗した＋共有がない端末", { ...none, clipboard: "fail", exec: false }, COACH_MSG_COPY_FAILED, "コピーできませんでした。質問文を選んでコピーしてください"]
    ]) {
      const label = `CoachSync ${name}（部品あり）`;
      const r = await runCoachSync(browser, origin, sc, false);
      checkCommon(r, label, false);
      assert.deepEqual(r.calls.share, sc.share === "none"
        ? [] : [{ title: "CoachSync：練習計画の相談", text: QUESTION }], label);
      assert.equal(r.msg, msg, label);
      assert.equal(r.toast, toast, label);
      // 部品ありでは DTShare.share の開始が記録される（共有がない端末でも呼ばれる）
      checkCoachOrder(r, label, true);
    }
    // コピーが終わらない間も共有が始まる（共有はコピーの完了を待たない）
    {
      const label = "CoachSync コピーが終わらない間も共有が始まる（部品あり）";
      const r = await runCoachSync(browser, origin, hang, false);
      checkCommon(r, label, false);
      assert.deepEqual(r.calls.share, [{ title: "CoachSync：練習計画の相談", text: QUESTION }], label);
      assert.equal(r.msg, null, label);
      checkCoachOrder(r, label, true);
    }
    for (const [name, sc, msg] of [
      ["共有できた", ok, COACH_MSG_SHARED],
      ["共有が失敗した（意図的変更：文）", fail, COACH_MSG_NO_SHARE],
      ["共有がない端末", none, COACH_MSG_NO_SHARE]
    ]) {
      const label = `CoachSync ${name}（部品なし）`;
      const r = await runCoachSync(browser, origin, sc, true);
      checkCommon(r, label, true);
      assert.deepEqual(r.calls.share, sc.share === "none"
        ? [] : [{ title: "CoachSync：練習計画の相談", text: QUESTION }], label);
      assert.equal(r.msg, msg, label);
      // 部品なしの予備でも、コピー（copyPlain）を先に始めてから共有する
      checkCoachOrder(r, label, sc.share !== "none");
    }

    assert.equal(scenes, 70, "比べる場面の数が70件でない");
    console.log(`AI相談の送信: ${scenes} scenes (TapScore 15 + PitchCount 12 + FormNote 32 + CoachSync 11); share/copy behavior as expected.`);
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
});

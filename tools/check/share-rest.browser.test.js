// 残りの共有・コピー（控えファイルの送信、リンク・画像の共有、LINE速報、
// 控えの文字のコピー、保存画像の共有、LINE用の文のコピー）の確認。
// main と並べて比べた60場面（TapScore 31件・PitchCount 12件・FormNote 12件・
// CoachSync 5件）を、変更後の挙動そのものを確かめるテストとして残す。
// 場面：共有できた／閉じた／共有が失敗した／共有がない端末（または canShare が
// false）／コピーが失敗した／部品なし。意図して変えた所は次の3つで、
// その場面は期待する文を直接たしかめる。
// a. TapScore の share-send・img-share、FormNote の #snapshare は、共有が
//    開けなかったとき DTShare.message('shareFailed', 言語) を出す
//    （閉じただけのときは何も出さない）。
// b. TapScore の line は、コピーできなかったときの知らせを分ける。
// c. CoachSync の copyTextFallback は、コピーできなかったとき失敗の文を出す。
// コピーと LINE を開く両方をする line では、クリップボードへの書きこみが
// window.open より先に始まることを window.__calls.order で確かめる。
import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const SHARE_URL = "https://example.test/#g=abc";
const SHARE_FAILED_JA = "送れませんでした。もう一度お試しください。";

// scenario: { share: 'ok'|'abort'|'fail'|'none', canShare: true|false|'none',
//             clipboard: 'ok'|'fail', exec: true|false, open: 'null', claude: true }
// --- harness start ---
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
    if (scenario.claude) {
      window.claude = { use: async (name) => {
        if (name !== 'downloads') return null;
        window.__calls.order.push('claude-' + name);
        return { save: async (data) => { window.__calls.order.push('claude-save'); window.__calls.open.push(data.filename); } };
      } };
    }
  `;
}

async function newContext(browser, origin, scenario, partAbsent, opts = {}) {
  const context = await browser.newContext({
    viewport: opts.desktop ? { width: 1280, height: 900 } : { width: 375, height: 844 },
    hasTouch: !opts.desktop,
    isMobile: !opts.desktop,
    serviceWorkers: "block",
    acceptDownloads: true
  });
  const errors = [];
  const downloads = [];
  context.on("page", (page) => {
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("download", (d) => downloads.push(d.suggestedFilename()));
  });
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
  return { context, errors, downloads };
}

// ---------- TapScore ----------
// action: 'backup' | 'legacy' | 'share-send' | 'share-copy' | 'img-share' | 'line'
async function runTapScore(browser, origin, scenario, partAbsent, action) {
  const { context, errors, downloads } = await newContext(browser, origin, scenario, partAbsent);
  const page = await context.newPage();
  try {
    await page.goto(origin + "/TapScore/");
    await page.waitForTimeout(400);
    if (action === "backup") {
      await page.locator('[data-act="backup"]:visible').first().click();
    } else if (action === "legacy") {
      await page.evaluate(async () => {
        localStorage.setItem("team-scorebook-games", JSON.stringify({ old1: { teams: ["A", "B"], ev: [] } }));
        await acts["backup-legacy"]();
      });
    } else {
      await page.locator('[data-act="demo"]').click();
      await page.evaluate(() => { if (typeof tourEnd === "function") tourEnd(); });
      await page.evaluate(() => {
        const id = Object.keys(games)[0];
        ui.gid = id; ui.view = "game"; render();
      });
      if (action === "line") {
        await page.locator('[data-act="line"]').click();
      } else if (action === "img-share") {
        await page.evaluate(() => {
          ui.img = { file: new File(["img"], "tapscore.png", { type: "image/png" }), name: "tapscore.png", url: "" };
          openSheet("img");
        });
        const btn = page.locator('[data-act="img-share"]');
        if (await btn.count()) await btn.click();
        else await page.evaluate(() => acts["img-share"]());
      } else {
        await page.evaluate((url) => { ui.shareUrl = url; openSheet("share"); }, SHARE_URL);
        const btn = page.locator(`[data-act="${action}"]`);
        if (await btn.count()) await btn.click();
        else await page.evaluate((a) => acts[a](), action);
      }
    }
    await page.waitForTimeout(500);
    const result = await page.evaluate(() => {
      const sh = document.getElementById("sh-url");
      return {
        calls: window.__calls,
        toast: document.getElementById("toast").textContent,
        marked: localStorage.getItem("tapscore-lastbak") !== null,
        selection: sh ? (sh.selectionStart === 0 && sh.selectionEnd === sh.value.length ? "all" : `${sh.selectionStart}-${sh.selectionEnd}`) : null,
        hasDTShare: typeof window.DTShare !== "undefined"
      };
    });
    return { ...result, downloads, errors };
  } finally { await context.close(); }
}

// ---------- PitchCount ----------
// action: 'export' | 'copy'
async function runPitchCount(browser, origin, scenario, partAbsent, action, opts = {}) {
  const { context, errors, downloads } = await newContext(browser, origin, scenario, partAbsent, opts);
  const page = await context.newPage();
  try {
    let frame = page;
    if (opts.iframe) {
      await page.goto(origin + "/__iframe.html");
      const handle = await page.locator("iframe").elementHandle();
      frame = await handle.contentFrame();
      await frame.waitForLoadState("domcontentloaded");
      await frame.waitForTimeout(300);
    } else {
      await page.goto(origin + "/PitchCount/");
      await page.waitForTimeout(300);
    }
    if (action === "export") {
      await frame.locator('[data-act="rule"]').first().click();
      await frame.locator('[data-act="tab"][data-v="settings"]').click();
      await frame.evaluate(() => { document.getElementById("toast").textContent = ""; });
      await frame.locator('[data-act="export"]').click();
    } else {
      await frame.evaluate(() => shareSheet("SHEET TEXT"));
      await frame.locator('[data-act="copy"]').click();
    }
    await page.waitForTimeout(500);
    const result = await frame.evaluate(() => {
      const ta = document.querySelector("#sheet textarea");
      return {
        calls: window.__calls,
        toast: document.getElementById("toast").textContent,
        sheet: document.getElementById("sheet").hidden ? null
          : document.querySelector("#sheet h3")?.textContent ?? null,
        sheetText: ta ? ta.value.slice(0, 30) : null,
        selection: ta ? (ta.selectionStart === 0 && ta.selectionEnd === ta.value.length ? "all" : `${ta.selectionStart}-${ta.selectionEnd}`) : null,
        hasDTShare: typeof window.DTShare !== "undefined"
      };
    });
    return { ...result, downloads, errors };
  } finally { await context.close(); }
}

// ---------- FormNote ----------
async function runFormNote(browser, origin, scenario, partAbsent, langDir) {
  const { context, errors, downloads } = await newContext(browser, origin, scenario, partAbsent);
  const page = await context.newPage();
  try {
    await page.goto(origin + "/" + langDir + "/");
    await page.waitForLoadState("domcontentloaded");
    await page.evaluate(() => {
      document.getElementById("snapbox").hidden = false;
      shareFile = new File(["img"], "form-note.png", { type: "image/png" });
      document.getElementById("snapshare").hidden = false;
    });
    await page.locator("#snapshare").click();
    await page.waitForTimeout(450);
    const result = await page.evaluate(() => ({
      calls: window.__calls,
      snapmsg: document.getElementById("snapmsg")?.textContent ?? null,
      hasDTShare: typeof window.DTShare !== "undefined"
    }));
    return { ...result, downloads, errors };
  } finally { await context.close(); }
}

// ---------- CoachSync ----------
async function runCoachSync(browser, origin, scenario, partAbsent) {
  const { context, errors, downloads } = await newContext(browser, origin, scenario, partAbsent);
  const page = await context.newPage();
  try {
    await page.goto(origin + "/CoachSync/");
    await page.waitForLoadState("domcontentloaded");
    await page.evaluate(() => copyTextFallback("LINE TEXT"));
    await page.waitForTimeout(450);
    const result = await page.evaluate(() => ({
      calls: window.__calls,
      toast: (document.querySelector("#toast-container > div:last-child") || {}).textContent ?? null,
      hasDTShare: typeof window.DTShare !== "undefined"
    }));
    return { ...result, downloads, errors };
  } finally { await context.close(); }
}
// --- harness end ---

// ---------- 場面 ----------
const ok = { share: "ok", canShare: true, clipboard: "ok", exec: true };
const abort = { share: "abort", canShare: true, clipboard: "ok", exec: true };
const fail = { share: "fail", canShare: true, clipboard: "ok", exec: true };
const canShareFalse = { share: "ok", canShare: false, clipboard: "ok", exec: true };
const none = { share: "none", canShare: "none", clipboard: "ok", exec: true };
const copyOk = { share: "ok", canShare: true, clipboard: "ok", exec: true };
const copyFail = { share: "ok", canShare: true, clipboard: "fail", exec: false };

test("残りの共有・コピーが DTShare と予備処理の両方で今までどおり動く（60場面）", { timeout: 10 * 60 * 1000 }, async function () {
  const server = await startServer(ROOT);
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch();
  let scenes = 0;
  const checkCommon = (r, label, partAbsent) => {
    scenes++;
    assert.equal(r.hasDTShare, !partAbsent, label);
    assert.deepEqual(r.errors, [], label);
  };
  // 共有に渡したファイル（名前は日付入りなので形だけ確かめる）
  const checkFileShare = (r, label, title, namePattern) => {
    assert.equal(r.calls.share.length, 1, label);
    assert.equal(r.calls.share[0].title, title, label);
    assert.equal(r.calls.share[0].files.length, 1, label);
    assert.match(r.calls.share[0].files[0].name, namePattern, label);
    assert.equal(r.calls.share[0].files[0].type, "application/json", label);
  };
  try {
    // TapScore 控えファイルの送信（部品あり）6件＋部品なし1件
    // shared のときだけ「送った」扱い（markBackup）。cancelled は何もしない。
    // unsupported・failed はファイル保存に進む。
    for (const [name, sc, partAbsent, shareCalls, downloads, marked, toast] of [
      ["共有できた", ok, false, 1, 0, true, "記録のファイルを送りました。ドライブやLINEのKeepなどに保存しておいてください"],
      ["閉じた", abort, false, 1, 0, false, ""],
      ["共有が失敗した→保存", fail, false, 1, 1, true, "記録のファイルを保存しました"],
      ["canShareがfalse→保存", canShareFalse, false, 0, 1, true, "記録のファイルを保存しました"],
      ["共有がない端末→保存", none, false, 0, 1, true, "記録のファイルを保存しました"],
      ["window.claude.use のときは共有しない", { ...ok, claude: true }, false, 0, 0, true, "記録のファイルを保存しました"],
      ["共有が失敗した→保存", fail, true, 1, 1, true, "記録のファイルを保存しました"]
    ]) {
      const label = `TapScore saveBackup ${name}（部品${partAbsent ? "なし" : "あり"}）`;
      const r = await runTapScore(browser, origin, sc, partAbsent, "backup");
      checkCommon(r, label, partAbsent);
      if (shareCalls) checkFileShare(r, label, "TapScoreの記録", /^tapscore-records-\d{4}-\d{2}-\d{2}\.json$/);
      else assert.deepEqual(r.calls.share, [], label);
      assert.equal(r.downloads.length, downloads, label);
      if (downloads) assert.match(r.downloads[0], /^tapscore-records-\d{4}-\d{2}-\d{2}\.json$/, label);
      assert.equal(r.marked, marked, label);
      assert.equal(r.toast, toast, label);
    }
    // TapScore 以前の記録の送信（部品あり）4件＋部品なし1件
    for (const [name, sc, partAbsent, shareCalls, downloads, toast] of [
      ["共有できた", ok, false, 1, 0, "以前の記録を送りました。ドライブなどに保存してください"],
      ["閉じた", abort, false, 1, 0, ""],
      ["共有が失敗した→保存", fail, false, 1, 1, "以前の記録を控えファイルに保存しました"],
      ["canShareがfalse→保存", canShareFalse, false, 0, 1, "以前の記録を控えファイルに保存しました"],
      ["共有できた", ok, true, 1, 0, "以前の記録を送りました。ドライブなどに保存してください"]
    ]) {
      const label = `TapScore saveLegacyBackup ${name}（部品${partAbsent ? "なし" : "あり"}）`;
      const r = await runTapScore(browser, origin, sc, partAbsent, "legacy");
      checkCommon(r, label, partAbsent);
      if (shareCalls) checkFileShare(r, label, "TapScoreの以前の記録", /^tapscore-previous-records-\d{4}-\d{2}-\d{2}\.json$/);
      else assert.deepEqual(r.calls.share, [], label);
      assert.equal(r.downloads.length, downloads, label);
      assert.equal(r.toast, toast, label);
    }
    // TapScore share-send（部品あり）4件＋部品なし1件
    // 意図的変更 a：失敗したときは shareFailed の文を toast に出す。閉じたときは何も出さない。
    for (const [name, sc, partAbsent, shareCalls, toast] of [
      ["共有できた", ok, false, 1, ""],
      ["閉じた", abort, false, 1, ""],
      ["共有が失敗した（意図的変更a）", fail, false, 1, SHARE_FAILED_JA],
      ["共有がない端末（意図的変更a）", none, false, 0, SHARE_FAILED_JA],
      ["共有が失敗した（意図的変更a）", fail, true, 1, SHARE_FAILED_JA]
    ]) {
      const label = `TapScore share-send ${name}（部品${partAbsent ? "なし" : "あり"}）`;
      const r = await runTapScore(browser, origin, sc, partAbsent, "share-send");
      checkCommon(r, label, partAbsent);
      assert.deepEqual(r.calls.share, shareCalls
        ? [{ title: "サンプルベアーズ 2 – 3 サンプルホークス", url: SHARE_URL }] : [], label);
      assert.equal(r.toast, toast, label);
    }
    // TapScore share-copy（部品あり）2件＋部品なし2件
    for (const [name, sc, partAbsent, toast, selection] of [
      ["コピーできた", copyOk, false, "リンクをコピーしました", null],
      ["コピーが失敗した", copyFail, false, "リンクを長押ししてコピーしてください", "all"],
      ["コピーできた", copyOk, true, "リンクをコピーしました", null],
      ["コピーが失敗した", copyFail, true, "リンクを長押ししてコピーしてください", "all"]
    ]) {
      const label = `TapScore share-copy ${name}（部品${partAbsent ? "なし" : "あり"}）`;
      const r = await runTapScore(browser, origin, sc, partAbsent, "share-copy");
      checkCommon(r, label, partAbsent);
      assert.deepEqual(r.calls.clipboard, [SHARE_URL], label);
      assert.equal(r.toast, toast, label);
      if (selection) assert.equal(r.selection, selection, label);
    }
    // TapScore img-share（部品あり）4件＋部品なし1件（意図的変更 a）
    for (const [name, sc, partAbsent, shareCalls, toast] of [
      ["共有できた", ok, false, 1, ""],
      ["閉じた", abort, false, 1, ""],
      ["共有が失敗した（意図的変更a）", fail, false, 1, SHARE_FAILED_JA],
      ["canShareがfalse（意図的変更a）", canShareFalse, false, 0, SHARE_FAILED_JA],
      ["共有が失敗した（意図的変更a）", fail, true, 1, SHARE_FAILED_JA]
    ]) {
      const label = `TapScore img-share ${name}（部品${partAbsent ? "なし" : "あり"}）`;
      const r = await runTapScore(browser, origin, sc, partAbsent, "img-share");
      checkCommon(r, label, partAbsent);
      assert.deepEqual(r.calls.share, shareCalls
        ? [{ title: "TapScore", files: [{ name: "tapscore.png", size: 3, type: "image/png" }] }] : [], label);
      assert.equal(r.toast, toast, label);
    }
    // TapScore line（部品あり）4件＋部品なし1件（意図的変更 b）
    for (const [name, sc, partAbsent, toast] of [
      ["コピーできた＋LINEを開けた", copyOk, false, "LINEを開きました（速報の文はコピー済み）"],
      ["コピーできた＋LINEを開けなかった", { ...copyOk, open: "null" }, false, "速報の文をコピーしました。LINEに貼り付けてください"],
      ["コピーが失敗した＋LINEを開けた（意図的変更b）", copyFail, false, "LINEを開きました。文が入っていないときは、速報の文を長押しでコピーして貼り付けてください"],
      ["コピーが失敗した＋LINEを開けなかった（意図的変更b）", { ...copyFail, open: "null" }, false, "速報の文をコピーできませんでした。もう一度お試しください"],
      ["コピーが失敗した＋LINEを開けた（意図的変更b）", copyFail, true, "LINEを開きました。文が入っていないときは、速報の文を長押しでコピーして貼り付けてください"]
    ]) {
      const label = `TapScore line ${name}（部品${partAbsent ? "なし" : "あり"}）`;
      const r = await runTapScore(browser, origin, sc, partAbsent, "line");
      checkCommon(r, label, partAbsent);
      assert.equal(r.calls.clipboard.length, 1, label);
      assert.match(r.calls.clipboard[0], /サンプルベアーズ 2 − 3 サンプルホークス/, label);
      assert.deepEqual(r.calls.open,
        ["https://line.me/R/share?text=" + encodeURIComponent(r.calls.clipboard[0])], label);
      // コピーを先に始め、待たずに LINE を開く（実際の呼び出し順）
      const order = r.calls.order;
      assert.ok(order.indexOf("clipboard") >= 0 && order.indexOf("open") > order.indexOf("clipboard"),
        `${label}: clipboard が open より先に呼ばれていない (${order})`);
      assert.equal(r.toast, toast, label);
    }

    // PitchCount export（部品あり）7件＋部品なし1件
    // shared のときだけ「送った」扱い。cancelled は何もしない。
    // unsupported はファイル保存に進み、failed は今までどおり知らせを出して終わる。
    for (const [name, sc, partAbsent, opts, shareCalls, downloads, sheet, toast] of [
      ["共有できた", ok, false, {}, 1, 0, null, "控えのファイルを送りました。ドライブやLINEのKeepなどに保存しておいてください"],
      ["閉じた", abort, false, {}, 1, 0, null, ""],
      ["共有が失敗した", fail, false, {}, 1, 0, null, "送れませんでした。もう一度お試しください"],
      ["canShareがfalse→保存", canShareFalse, false, {}, 0, 1, "控え", ""],
      ["共有がない端末→保存", none, false, {}, 0, 1, "控え", ""],
      ["iframeの中では共有しない→保存", ok, false, { iframe: true }, 0, 1, "控え", ""],
      ["パソコンでは共有しない→保存", ok, false, { desktop: true }, 0, 1, "控え", ""],
      ["共有が失敗した", fail, true, {}, 1, 0, null, "送れませんでした。もう一度お試しください"]
    ]) {
      const label = `PitchCount export ${name}（部品${partAbsent ? "なし" : "あり"}）`;
      const r = await runPitchCount(browser, origin, sc, partAbsent, "export", opts);
      checkCommon(r, label, partAbsent);
      if (shareCalls) checkFileShare(r, label, "PitchCountの控え", /^pitchcount-\d{4}-\d{2}-\d{2}\.json$/);
      else assert.deepEqual(r.calls.share, [], label);
      assert.equal(r.downloads.length, downloads, label);
      if (downloads) assert.match(r.downloads[0], /^pitchcount-\d{4}-\d{2}-\d{2}\.json$/, label);
      assert.equal(r.sheet, sheet, label);
      assert.equal(r.toast, toast, label);
    }
    // PitchCount copy（部品あり）2件＋部品なし2件
    for (const [name, sc, partAbsent, toast, selection] of [
      ["コピーできた", copyOk, false, "コピーしました", null],
      ["コピーが失敗した", copyFail, false, "文字を選びました。長押しでコピーしてください", "all"],
      ["コピーできた", copyOk, true, "コピーしました", null],
      ["コピーが失敗した", copyFail, true, "文字を選びました。長押しでコピーしてください", "all"]
    ]) {
      const label = `PitchCount copy ${name}（部品${partAbsent ? "なし" : "あり"}）`;
      const r = await runPitchCount(browser, origin, sc, partAbsent, "copy");
      checkCommon(r, label, partAbsent);
      assert.deepEqual(r.calls.clipboard, ["SHEET TEXT"], label);
      assert.equal(r.toast, toast, label);
      if (selection) assert.equal(r.selection, selection, label);
    }

    // FormNote #snapshare：ja 6件＋en 3件＋es 3件（意図的変更 a）
    const FORMNOTE_FAILED = {
      "form-note": SHARE_FAILED_JA,
      "form-note-en": "Could not send. Please try again.",
      "form-note-es": "No se pudo enviar. Inténtalo de nuevo."
    };
    for (const [langDir, name, sc, partAbsent, shareCalls, snapmsg] of [
      ["form-note", "共有できた", ok, false, 1, ""],
      ["form-note", "閉じた", abort, false, 1, ""],
      ["form-note", "共有が失敗した（意図的変更a）", fail, false, 1, FORMNOTE_FAILED["form-note"]],
      ["form-note", "canShareがfalse（意図的変更a）", canShareFalse, false, 0, FORMNOTE_FAILED["form-note"]],
      ["form-note", "共有がない端末（意図的変更a）", none, false, 0, FORMNOTE_FAILED["form-note"]],
      ["form-note", "共有が失敗した（意図的変更a）", fail, true, 1, FORMNOTE_FAILED["form-note"]],
      ["form-note-en", "共有できた", ok, false, 1, ""],
      ["form-note-en", "共有が失敗した（意図的変更a）", fail, false, 1, FORMNOTE_FAILED["form-note-en"]],
      ["form-note-en", "共有が失敗した（意図的変更a）", fail, true, 1, FORMNOTE_FAILED["form-note-en"]],
      ["form-note-es", "共有できた", ok, false, 1, ""],
      ["form-note-es", "共有が失敗した（意図的変更a）", fail, false, 1, FORMNOTE_FAILED["form-note-es"]],
      ["form-note-es", "共有が失敗した（意図的変更a）", fail, true, 1, FORMNOTE_FAILED["form-note-es"]]
    ]) {
      const label = `FormNote ${langDir} #snapshare ${name}（部品${partAbsent ? "なし" : "あり"}）`;
      const r = await runFormNote(browser, origin, sc, partAbsent, langDir);
      checkCommon(r, label, partAbsent);
      assert.deepEqual(r.calls.share, shareCalls
        ? [{ title: "FormNote", text: `FormNote\n${origin}/${langDir}/`,
             files: [{ name: "form-note.png", size: 3, type: "image/png" }] }]
        : [], label);
      assert.equal(r.snapmsg, snapmsg, label);
    }

    // CoachSync copyTextFallback（部品あり）3件＋部品なし2件（意図的変更 c）
    const COACH_OK = "LINE用の文をコピーしました。LINEのトークに貼り付けて送ってください";
    const COACH_NG = "コピーに失敗しました。ブラウザの権限をご確認ください";
    for (const [name, sc, partAbsent, clipboardCalls, toast] of [
      ["コピーできた", copyOk, false, ["LINE TEXT"], COACH_OK],
      ["clipboardが失敗してもexecCommandでコピーできた", { ...copyOk, clipboard: "fail", exec: true }, false, ["LINE TEXT"], COACH_OK],
      ["コピーが失敗した（意図的変更c）", copyFail, false, ["LINE TEXT"], COACH_NG],
      ["コピーできた", copyOk, true, [], COACH_OK],
      ["コピーが失敗した（意図的変更c）", { ...copyOk, exec: false }, true, [], COACH_NG]
    ]) {
      const label = `CoachSync copyTextFallback ${name}（部品${partAbsent ? "なし" : "あり"}）`;
      const r = await runCoachSync(browser, origin, sc, partAbsent);
      checkCommon(r, label, partAbsent);
      assert.deepEqual(r.calls.clipboard, clipboardCalls, label);
      assert.equal(r.toast, toast, label);
    }

    assert.equal(scenes, 60, "比べる場面の数が60件でない");
    console.log(`残りの共有・コピー: ${scenes} scenes (TapScore 31 + PitchCount 12 + FormNote 12 + CoachSync 5); share/copy behavior as expected.`);
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
});

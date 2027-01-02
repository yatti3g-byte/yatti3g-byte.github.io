// CoachSync の多言語化（CoachSync/I18N.md）の各段階で、日本語版が変わらないことを確かめる。
// main（変更の前）の版の CoachSync と、今の CoachSync を同じ時刻・同じ乱数で開き、
// 見本6つ × 組み方（ローテーション・ポジション別・レベル別）の画面・A4シート・LINE用の文・AI相談の文と、
// 保存したプランの中身を並べ比べる。
// main の版のサーバーは、CoachSync/ の中のファイル（入口・app.css・app.js、のちの言語別データ）を
// すべて main の版から出す（今の版の app.js を読んでしまわないように）。
// 意図した変更：
// - 段階1で、練習の評価を固定の値（hit・good・again）で保存するようにした（前は表示の文）。保存の比べ方で読みかえる。
// - 段階2で、全体テーマの見本のボタンが、文ではなく key（speed・firstStep・attack）を渡すようにした。画面の比べ方で読みかえる。
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import http from "node:http";
import { test } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";
import { dropUpdated } from "./updated-date.mjs";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const NOW = new Date("2026-05-03T03:00:00Z"); // 日本時間 2026-05-03（日）12:00
const KEY = "coachsync_saved_plans_v1";
const OLD_RATING = { "◎ 狙い通り達成": "hit", "○ 概ね良好": "good", "△ 要継続反復": "again" };
// main の版がもう固定の値（hit など）なら、そのまま比べる

const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "application/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg"
};

// 横断点検（Issue #235 PR5）で、わざと変えた文（負荷の診断の言い方・見本の説明・ドリルの安全とカバーの文・全体テーマ）。
// main の版にこの直しがないときは、main の版のファイルにも同じ直しを当ててから比べる（main との差分から作った）
const AUDIT_FIXES = {
"/CoachSync/app.js": [
[
"        'BD_TERM_LINKS.16': '捕手のフレーミングと片膝構え（ワンニー）の使い分け',\n        'BD_TERM_LINKS.17': '実戦的な牽制（サイン共有・走者の癖・二塁牽制）',",
"        'BD_TERM_LINKS.16': 'キャッチャーのフレーミングと片膝構え（ワンニー）の使い分け',\n        'BD_TERM_LINKS.17': '実戦的な牽制（サイン共有・ランナーの癖・二塁牽制）',"
],
[
"        'BD_TERM_LINKS.21': '一・三塁で一塁走者が挟まれた時の「三塁走者の判断ポイント」',",
"        'BD_TERM_LINKS.21': '一・三塁で一塁ランナーが挟まれた時の「三塁ランナーの判断ポイント」',"
]
],
"/CoachSync/index.html": [
[
"    <div id=\"dt-series\" data-version=\"1.13\" data-updated=\"2027-01-02\"></div>",
"    <div id=\"dt-series\" data-version=\"1.14\" data-updated=\"2027-01-02\"></div>"
]
],
"/CoachSync/en/index.html": [
[
"    <div id=\"dt-series\" data-version=\"1.13\" data-updated=\"2027-01-02\"></div>",
"    <div id=\"dt-series\" data-version=\"1.14\" data-updated=\"2027-01-02\"></div>"
]
],
"/CoachSync/es/index.html": [
[
"    <div id=\"dt-series\" data-version=\"1.13\" data-updated=\"2027-01-02\"></div>",
"    <div id=\"dt-series\" data-version=\"1.14\" data-updated=\"2027-01-02\"></div>"
]
]
};
function patchBaseline(pathname, body) {
  const fixes = AUDIT_FIXES[pathname.endsWith("/") ? pathname + "index.html" : pathname];
  if (!body || !fixes) return body;
  let t = body.toString("utf8");
  for (const [from, to] of fixes) if (!t.includes(to) && t.includes(from)) t = t.replace(from, to);
  return Buffer.from(t, "utf8");
}

function baselineFile(baseRef, pathname) {
  let rel = decodeURIComponent(pathname.slice(1));
  if (rel.endsWith("/")) rel += "index.html";
  try {
    return execFileSync("git", ["show", `${baseRef}:${rel}`], { cwd: ROOT, maxBuffer: 64 * 1024 * 1024 });
  } catch {
    return null;
  }
}

// 同じ乱数・同じ時刻にする（ドリルの行の id などが乱数から作られるため）
async function newPage(browser) {
  const context = await browser.newContext({ timezoneId: "Asia/Tokyo", viewport: { width: 375, height: 844 }, serviceWorkers: "block" });
  await context.addInitScript(() => {
    let seed = 12345;
    Math.random = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
    localStorage.clear();
  });
  const page = await context.newPage();
  await page.clock.setFixedTime(NOW);
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  return { context, page, errors };
}

async function capture(page, url) {
  await page.goto(url);
  await page.waitForFunction(() => typeof applySample === "function" && document.querySelector("#station-cards, main"));
  return page.evaluate(async () => {
    const wait = () => new Promise(r => setTimeout(r, 30));
    // 画面の HTML（段階1で <script> と <style> を別のファイルに移したので、それらを外して比べる。
    // 知らせ（トースト）は消えるまでの時間で残ったり消えたりするので外す）
    // 段階4d で足した言語の切りかえ（#menu-langs）は比べない
    // 段階3a で付けた文の key の印（data-i18n・data-i18n-attr）も外して比べる
    const bodyHtml = () => { const c = document.body.cloneNode(true); c.querySelectorAll("script, style, #toast-container > *, #menu-langs").forEach(x => x.remove()); c.querySelectorAll("[data-i18n], [data-i18n-attr]").forEach(x => { x.removeAttribute("data-i18n"); x.removeAttribute("data-i18n-attr"); }); return c.innerHTML.replace(/ data-i18n(?:-attr)?="[^"]*"/g, "").replace(/\n\s*\n/g, "\n"); };
    const out = { start: document.body.innerText, cases: {} };
    let copied = null;
    window.copyTextFallback = text => { copied = text; };
    const ids = SAMPLES.map(x => x.id);
    for (const id of ids) {
      for (const layout of ["rotation", "position", "level"]) {
        applySample(id, true);
        await wait();
        if (layout !== "rotation") { setLayout(layout); await wait(); }
        // 標準の見本では、班・組を4つにした画面も見る（4つ目の班・組の名前とコーチ名）
        if (id === "standard") {
          const sel = document.getElementById(layout === "rotation" ? "station-count" : "group-count");
          sel.value = "4"; sel.dispatchEvent(new Event("change")); await wait();
        }
        const c = {};
        c.screen = bodyHtml();
        openBriefingModal(); await wait();
        c.sheet = document.getElementById("briefing-sheet").innerHTML;
        closeBriefingModal(); await wait();
        copied = null; copyLineText(); c.line = copied;
        openAiModal(); await wait();
        document.getElementById("ai-grade").value = "low";
        document.getElementById("ai-players").value = "14";
        document.getElementById("ai-ask").value = "待ち時間を減らしたい";
        refreshAiText();
        c.ai = document.getElementById("ai-text").value;
        document.getElementById("ai-mask").checked = false; refreshAiText();
        c.aiShown = document.getElementById("ai-text").value;
        document.getElementById("ai-mask").checked = true;
        closeAiModal(); await wait();
        out.cases[id + "/" + layout] = c;
      }
    }
    // 保存したプラン：評価を付けて保存し、一覧を開く
    applySample("standard", true); await wait();
    document.querySelector(".rating-btn").click(); await wait();
    out.ratingScreen = document.getElementById("rating-buttons").outerHTML;
    saveCurrentPlan(); await wait();
    openSavedPlansModal(); await wait();
    out.savedList = bodyHtml();
    out.saved = localStorage.getItem("coachsync_saved_plans_v1");
    // BaseballDecode から届いたドリル（段階3c）：確かめる画面と、足したあとの画面・A4シート・LINE用の文・AI相談の文
    const bdItems = [
      { id: "bat-001", name: "体の開きを抑えるティー", cat: "打撃", goal: "前の肩を残して打つ", fit: "all", arm: 1 },
      { id: "pit-003", name: "けん制の足の運び", cat: "投手", goal: "プレートを外す足を速く", fit: "battery", arm: 2 }
    ];
    for (const layout of ["rotation", "position", "level"]) {
      applySample("standard", true); await wait();
      if (layout !== "rotation") { setLayout(layout); await wait(); }
      openBdModal(bdItems); await wait();
      const bd = { modal: bodyHtml() };
      addBdDrills(); await wait();
      bd.screen = bodyHtml();
      openBriefingModal(); await wait();
      bd.sheet = document.getElementById("briefing-sheet").innerHTML;
      closeBriefingModal(); await wait();
      copied = null; copyLineText(); bd.line = copied;
      openAiModal(); await wait();
      document.getElementById("ai-mask").checked = false; refreshAiText();
      bd.ai = document.getElementById("ai-text").value;
      document.getElementById("ai-mask").checked = true;
      closeAiModal(); await wait();
      out.cases["bd/" + layout] = bd;
    }
    // 知らせ（トースト）・確認の画面・保存の知らせの帯の文（段階3b）。いろいろな操作をして、出た文を順に集める
    const msgs = [];
    window.showToast = (m, err) => msgs.push("toast" + (err ? "!" : "") + "：" + m);
    window.openConfirm = o => { msgs.push("confirm：" + [o.title, o.body, o.ok].join(" ｜ ")); if (o.onOk) o.onOk(); };
    const step = async (name, fn) => { msgs.push("# " + name); try { fn(); } catch (e) { msgs.push("例外：" + e.message); } await wait(); };
    await step("見本", () => SAMPLES.forEach(x => applySample(x.id)));
    for (const v of ["rotation", "position", "level"]) await step("組み方 " + v, () => { setLayout(v); applySample("standard"); });
    await step("テーマ", () => setThemePreset("speed"));
    await step("ローテのドリル", () => { setLayout("rotation"); changeStationDrill(0, "bunt_control"); changeStationStep(0, 3); });
    for (const v of ["position", "level"]) await step("組のドリル " + v, () => { setLayout(v); addGroupDrill(0); changeGroupDrill(0, 0, "rundown"); changeGroupStep(0, 0, 2); removeGroupDrill(0, 0); });
    await step("見本を開く（変更あり）", () => chooseSample("rain"));
    await step("保存", () => saveCurrentPlan());
    await step("同じ内容を保存", () => saveCurrentPlan());
    await step("保存したプランを開く", () => { setThemePreset("attack"); restoreSavedPlan(0); });
    await step("保存したプランを消す", () => deleteSavedPlan(0));
    await step("読めないデータ", () => { localStorage.setItem("coachsync_saved_plans_v1", "{壊れた"); updateStorageBanner(); msgs.push("帯：" + document.getElementById("storage-banner").innerText); saveCurrentPlan(); clearBrokenPlans(); updateStorageBanner(); });
    out.msgs = msgs;
    return out;
  });
}

test("CoachSync の日本語版が、main の版と同じ", { timeout: 5 * 60 * 1000 }, async () => {
  const baseRef = process.env.GITHUB_REF === "refs/heads/main" ? "HEAD^" : `origin/${process.env.GITHUB_BASE_REF || "main"}`;
  const currentServer = await startServer(ROOT);
  const current = `http://127.0.0.1:${currentServer.address().port}/CoachSync/`;
  const baselineServer = http.createServer((req, res) => {
    const pathname = new URL(req.url, "http://localhost").pathname;
    const body = pathname.startsWith("/CoachSync/") ? patchBaseline(pathname, baselineFile(baseRef, pathname)) : null;
    if (pathname.startsWith("/CoachSync/") && !body) { res.writeHead(404); res.end(); return; }
    if (body) {
      const ext = (pathname.endsWith("/") ? ".html" : pathname.slice(pathname.lastIndexOf("."))).toLowerCase();
      res.writeHead(200, { "content-type": TYPES[ext] || "application/octet-stream" });
      res.end(body);
      return;
    }
    // CoachSync の外（shared/ など）は今の版から出す
    http.get(`http://127.0.0.1:${currentServer.address().port}${req.url}`, r => { res.writeHead(r.statusCode, r.headers); r.pipe(res); });
  });
  await new Promise(r => baselineServer.listen(0, "127.0.0.1", r));
  const baseline = `http://127.0.0.1:${baselineServer.address().port}/CoachSync/`;
  const browser = await chromium.launch();
  try {
    const a = await newPage(browser), b = await newPage(browser);
    const before = await capture(a.page, baseline);
    const after = await capture(b.page, current);
    assert.deepEqual(b.errors, [], "今の版でブラウザのエラー");

    // 保存：評価だけ、前の版の表示の文を固定の値に読みかえて比べる
    const beforeSaved = JSON.parse(before.saved), afterSaved = JSON.parse(after.saved);
    assert.equal(afterSaved[0].rating, "hit", "評価は固定の値で保存する");
    // 段階4a：保存日時を時刻の数（savedAtMs）でも持つようにした。表示の文（savedAt）は前と同じ。数は保存した瞬間で変わるので比べない
    afterSaved.forEach(p => { assert.equal(typeof p.savedAtMs, "number", "savedAtMs は時刻の数"); delete p.savedAtMs; });
    beforeSaved.forEach(p => { delete p.savedAtMs; });
    beforeSaved.forEach(p => { if (p.rating) p.rating = OLD_RATING[p.rating] ?? p.rating; });
    assert.deepEqual(afterSaved, beforeSaved, "保存したプランの中身");
    // 評価のボタン：data-val と onclick の値だけが変わる
    // 段階2：全体テーマの見本のボタンは、文ではなく key（CS_TEXT の themes）を渡すようにした
    const THEME_KEY = { "スピードの中で正確に処理する（捕ってから1・2のリズム）": "speed", "一歩目の反応を早くし、仲間へ具体的な声を届ける": "firstStep", "失敗を恐れず「攻めの姿勢（前への一歩）」を徹底する": "attack" };
    const fixTheme = html => html.replace(/setThemePreset\('([^']*)'\)/g, (m, t) => `setThemePreset('${THEME_KEY[t] || t}')`);
    const fix = html => fixTheme(html).replace(/'◎ 狙い通り達成'|"◎ 狙い通り達成"|'○ 概ね良好'|"○ 概ね良好"|'△ 要継続反復'|"△ 要継続反復"/g, m => m[0] + OLD_RATING[m.slice(1, -1)] + m[0]).replace(/<!-- 評価：[^>]*-->/g, "").replace(/ data-i18n(?:-attr)?="[^"]*"/g, "");
    // ↑ 段階3a の文の key の印は、場所の図を写した A4シートなどにも入るので、どこでも外して比べる
    // Issue #232：ロゴの塁の点き方（三塁と本塁）を変えた。見出しと印刷の印のロゴ、その説明のコメントは比べない
    const dropLogo = html => html.replace(/<svg class="cs-(?:logo|credit-mark)"[\s\S]*?<\/svg>/g, "<svg-logo>").replace(/<!-- ロゴ（DUGOUTTOOLS\.md §3）[^>]*-->/g, "");
    const strip = o => typeof o === "string" ? dropLogo(fix(o)) : Array.isArray(o) ? o.map(strip) : o && typeof o === "object" ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, strip(v)])) : o;
    delete before.saved; delete after.saved;
    const b2 = dropUpdated(strip(before)), a2 = dropUpdated(strip(after)); // 更新日は、アプリを変えるたびに変わる
    assert.equal(a2.start, b2.start, "最初の画面の文");
    for (const k of Object.keys(b2.cases)) assert.deepEqual(a2.cases[k], b2.cases[k], k);
    assert.deepEqual(Object.keys(a2.cases), Object.keys(b2.cases));
    assert.equal(a2.ratingScreen, b2.ratingScreen, "評価のボタン");
    assert.equal(a2.savedList, b2.savedList, "保存したプランの一覧");
    assert.deepEqual(a2.msgs, b2.msgs, "知らせ・確認の画面・保存の知らせの帯の文");
    assert.ok(b2.msgs.filter(x => /^toast|^confirm/.test(x)).length > 15, "知らせ・確認の文をいくつも集めた");
    assert.deepEqual(a2.msgs.filter(x => x.startsWith("例外")), [], "操作で例外が出ない");
    await a.context.close(); await b.context.close();
  } finally {
    await browser.close();
    currentServer.close();
    baselineServer.close();
  }
});

test("CoachSync：前の版で保存したプラン（評価が表示の文）を読みこめる。保存は shared/storage.v1.js を使う", { timeout: 2 * 60 * 1000 }, async () => {
  const server = await startServer(ROOT);
  const url = `http://127.0.0.1:${server.address().port}/CoachSync/`;
  const browser = await chromium.launch();
  try {
    const { context, page, errors } = await newPage(browser);
    await page.goto(url);
    await page.waitForFunction(() => typeof applySample === "function");
    const r = await page.evaluate(async () => {
      const wait = () => new Promise(r => setTimeout(r, 30));
      applySample("standard", true); await wait();
      saveCurrentPlan(); await wait();
      const plans = JSON.parse(localStorage.getItem("coachsync_saved_plans_v1"));
      const out = {};
      for (const [old, code] of [["◎ 狙い通り達成", "hit"], ["○ 概ね良好", "good"], ["△ 要継続反復", "again"], ["読めない値", ""]]) {
        plans[0].rating = old;
        localStorage.setItem("coachsync_saved_plans_v1", JSON.stringify(plans));
        openSavedPlansModal(); await wait();
        const label = (document.querySelector("#saved-plans-list, body").innerText.match(/\[[^\]]*\]/) || [""])[0];
        doRestoreSavedPlan(0); await wait();
        out[old] = { rating: appState.rating, pressed: [...document.querySelectorAll(".rating-btn")].filter(x => x.getAttribute("aria-pressed") === "true").map(x => x.dataset.val), label };
      }
      // shared/storage.v1.js を使っている（壊れたデータは消さずに「読めない」として扱う）
      localStorage.setItem("coachsync_saved_plans_v1", "{壊れた");
      out.broken = readSavedPlans();
      out.dt = !!window.DTStorage && typeof STORE === "object" && STORE !== null;
      return out;
    });
    assert.deepEqual(r["◎ 狙い通り達成"], { rating: "hit", pressed: ["hit"], label: "[◎ 狙い通り]" });
    assert.deepEqual(r["○ 概ね良好"], { rating: "good", pressed: ["good"], label: "[○ おおむね良好]" });
    assert.deepEqual(r["△ 要継続反復"], { rating: "again", pressed: ["again"], label: "[△ 次回も継続]" });
    assert.equal(r["読めない値"].rating, "");
    assert.deepEqual(r["読めない値"].pressed, []);
    assert.deepEqual(r.broken, { ok: false, reason: "broken" });
    assert.equal(r.dt, true, "DTStorage で読み書きする");
    assert.deepEqual(errors, []);
    await context.close();
  } finally {
    await browser.close();
    server.close();
  }
});

// 段階2：ドリル図鑑・練習場所・見本の文が、言語別の表（CS_TEXT）から出る
test("CoachSync：ドリル図鑑と見本の文が表（CS_TEXT）からそろって出る", { timeout: 2 * 60 * 1000 }, async () => {
  const server = await startServer(ROOT);
  const url = `http://127.0.0.1:${server.address().port}/CoachSync/`;
  const browser = await chromium.launch();
  try {
    const { context, page, errors } = await newPage(browser);
    await page.goto(url);
    await page.waitForFunction(() => typeof applySample === "function");
    const r = await page.evaluate(() => {
      const out = [], t = CS_TEXT.ja;
      const stepKeys = "label,coachFocus,coachNg,buddyWatch,buddyVoice";
      for (const d of DRILL_CODE) {
        const x = t.drills[d.id];
        if (!x) { out.push("ドリルの文がない：" + d.id); continue; }
        if (!x.name || !x.skillFocus) out.push("名前・ねらいがない：" + d.id);
        for (const n of [1, 2, 3]) if (!x.steps[n] || Object.keys(x.steps[n]).join(",") !== stepKeys || Object.values(x.steps[n]).some(v => !v)) out.push("段階の文が欠けた：" + d.id + " " + n);
        if (!CATEGORY_KEYS.includes(d.cat)) out.push("カテゴリのコードが違う：" + d.id);
      }
      if (Object.keys(t.drills).length !== DRILL_CODE.length) out.push("表にない id のドリルの文がある");
      for (const k of CATEGORY_KEYS) if (!t.categories[k]) out.push("カテゴリの名前がない：" + k);
      for (const a of FIELD_AREAS) if (!t.areas[a.id] || a.name !== t.areas[a.id]) out.push("練習場所の名前：" + a.id);
      for (const id of SAMPLE_IDS) if (!t.samples[id] || !t.samples[id].name || !t.samples[id].desc) out.push("見本の名前・説明：" + id);
      // 全体テーマの見本のボタン（key を渡す）
      const themes = [];
      for (const b of document.querySelectorAll('[onclick^="setThemePreset("]')) {
        b.click();
        themes.push(document.getElementById("overall-theme").value);
      }
      return { out, themes, drills: DRILL_LIBRARY.length, cats: DRILL_CATEGORIES };
    });
    assert.deepEqual(r.out, []);
    assert.equal(r.drills, 18, "ドリル図鑑は18種類");
    assert.deepEqual(r.cats, ["守備", "打撃", "送球・捕球", "走塁・反応", "バッテリー"]);
    assert.deepEqual(r.themes, ["スピードの中で正確に処理する（捕ってから1・2のリズム）", "一歩目の反応を早くし、仲間へ具体的な声を届ける", "打球へ一歩目を早く出す。捕れない打球は体の前で止める（攻めの姿勢）"]);
    assert.deepEqual(errors, []);
    await context.close();
  } finally {
    await browser.close();
    server.close();
  }
});

// 段階3a：入口の HTML の日本語の文と属性に、すべて表の key が付いている。表の欠けがない
test("CoachSync：入口の HTML の文がすべて表（UI_STRINGS）から出る", { timeout: 2 * 60 * 1000 }, async () => {
  const server = await startServer(ROOT);
  const url = `http://127.0.0.1:${server.address().port}/CoachSync/`;
  const browser = await chromium.launch();
  try {
    const { context, page, errors } = await newPage(browser);
    await page.goto(url);
    await page.waitForFunction(() => typeof applySample === "function");
    const r = await page.evaluate(async () => {
      const JP = /[\u3040-\u30ff\u3400-\u9fff]/, out = [];
      const src = await (await fetch(location.pathname)).text();
      const doc = new DOMParser().parseFromString(src, "text/html");
      doc.querySelectorAll("script, style, title").forEach(x => x.remove());
      // 文：日本語の文の数と、data-i18n の key の数が合う
      const walk = doc.createTreeWalker(doc.body, NodeFilter.SHOW_ELEMENT);
      for (let el = walk.currentNode; el; el = walk.nextNode()) {
        const n = [...el.childNodes].filter(x => x.nodeType === 3 && JP.test(x.nodeValue)).length;
        const keys = (el.getAttribute("data-i18n") || "").split(" ").filter(Boolean);
        if (n !== keys.length) out.push(`文の key の数が合わない：<${el.tagName.toLowerCase()} id=${el.id}> 文${n}・key${keys.length}`);
        keys.forEach(k => { if (!(k in UI_STRINGS.ja)) out.push("表にない key：" + k); });
        const ak = new Map((el.getAttribute("data-i18n-attr") || "").split(";").filter(Boolean).map(x => [x.slice(0, x.indexOf(":")), x.slice(x.indexOf(":") + 1)]));
        for (const a of el.attributes) {
          if (/^on|^data-i18n/.test(a.name) || !JP.test(a.value)) continue;
          if (!ak.has(a.name)) out.push(`属性に key がない：<${el.tagName.toLowerCase()} id=${el.id}> ${a.name}`);
          else if (UI_STRINGS.ja[ak.get(a.name)] !== a.value) out.push(`属性の文が表と違う：${a.name}`);
        }
      }
      return { out, missing: window.CS_UI_MISSING_STRINGS.slice(), keys: Object.keys(UI_STRINGS.ja).length };
    });
    assert.deepEqual(r.out, []);
    assert.deepEqual(r.missing, [], "表にない key を使った");
    assert.ok(r.keys > 150, "表の項目の数");
    assert.deepEqual(errors, []);
    await context.close();
  } finally {
    await browser.close();
    server.close();
  }
});

// 段階3b・3c：app.js の中で、日本語の文が残ってよいのは、言語別の表（CS_TEXT・UI_STRINGS）・前の版の評価の読みかえ（RATINGS）と、
// 利用者が入れた日本語の文を読み分ける正規表現（班分けメンバー・名前を伏せる・BaseballDecode のカテゴリ）だけ。コメントは除く。
// 読み分ける正規表現は、段階4で言語ごとの決まりにする（CoachSync/I18N.md）
test("CoachSync：app.js の日本語の文は、表と読み分けの正規表現のほかにない", async () => {
  const fs = await import("node:fs");
  const lines = fs.readFileSync(new URL("../../CoachSync/app.js", import.meta.url), "utf8").split("\n");
  const PARSERS = new Set(["bdFitForCat", "bdArmLoad", "splitMemberNames", "memberCounts", "personNames", "buildAiPlanText", "MEMBER_PARSE"]);
  const TABLES = new Set(["CS_TEXT", "UI_STRINGS", "RATINGS", "CS_LANG_LIST"]);
  // 段階4a から、記号（、・：〜【】（）全角の空白など）も表の外に残さない
  const JP = /[\u3000-\u303f\u3040-\u30ff\u3400-\u9fff\uff00-\uffef]/;
  let top = "", left = [];
  lines.forEach((l, i) => {
    const m = l.match(/^    (?:async\s+)?(?:function\s+(\w+)|const\s+(\w+)|let\s+(\w+))/);
    if (m) top = m[1] || m[2] || m[3];
    const code = l.replace(/^\s*\/\/.*$/, "").replace(/\s\/\/ .*$/, "").replace(/\/\*.*?\*\//g, "").replace(/<!--.*?-->/g, "");
    // 読み分けの関数では、正規表現（/…/）の中の日本語だけを許す
    const rest = PARSERS.has(top) ? code.replace(/\/(?:\\.|\[[^\]]*\]|[^/\n])+\/[gimsuy]*/g, "") : code;
    if (JP.test(rest) && !TABLES.has(top)) left.push(`${i + 1}行目（${top}）：${l.trim().slice(0, 60)}`);
  });
  assert.deepEqual(left, []);
});

// PitchCount の多言語化（PitchCount/I18N.md）の各段階で、日本語版の画面が変わらないことを確かめる。
// main（変更の前）の版の PitchCount と、今の PitchCount を同じ保存データ・同じ時刻で開き、
// 4つのタブの画面・ページ全体の文・登板可否の共有の文・試合終了の共有の文・AI相談の文を並べ比べる。
// main の版のサーバーは、PitchCount/ の中のファイル（入口・app.css・app.js、のちの langs.js や言語別データ）を
// すべて main の版から出す。そうしないと、段階2・3で main の入口が今の版の app.js を読んでしまい、違いを見つけられない。
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import http from "node:http";
import { test } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";
import { dropUpdated } from "./updated-date.mjs";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const NOW = new Date("2026-05-03T03:00:00Z"); // 日本時間 2026-05-03（日）12:00
const TABS = ["board", "count", "history", "settings"];

function fixture(rule, cls) {
  const players = [
    { id: "p1", name: "先発", no: "1", cls },
    { id: "p2", name: "中継ぎ", no: "11", cls },
    { id: "p3", name: "抑え", no: "18", cls }
  ];
  const outings = [
    { id: "o1", pid: "p1", date: "2026-05-02", n: 55, opp: "ホークス", sid: "g0" },
    { id: "o2", pid: "p2", date: "2026-05-01", n: 30, opp: "ベアーズ" },
    { id: "o3", pid: "p2", date: "2026-05-02", n: 40, opp: "ホークス", sid: "g0" },
    { id: "o4", pid: "p3", date: "2026-04-28", n: 70, opp: "イーグルス" },
    { id: "o5", pid: "p1", date: "2026-05-03", n: 12, opp: "ライオンズ", sid: "g1" }
  ];
  return {
    v: 1, rule, custom: { day: "80", two: "", week: "200" }, players, outings,
    live: { id: "g1", date: "2026-05-03", opp: "ライオンズ", cur: "p1", hist: [] }
  };
}

const CASES = [
  ["gakudo", ""], ["gakudo", "low"], ["chu", ""], ["koko", ""], ["boys", ""],
  ["little", "u12"], ["little", "u10"], ["little", "u8"], ["little", "u14"], ["custom", ""], ["", ""]
];
// 日本語版のリトルリーグは、部門（major・minor・inter）からリトル年齢（u12・u10・u8・u14）に直した（事実の誤りの修正）。
// 比べる元（main）がまだ部門の版のときは、リトルリーグの画面は違うのが正しいので比べない。
// 元がリトル年齢の版になったら（このPRのマージのあと）、自動でまた比べる。リトルリーグの数字は pitchcount.rules.browser.test.js で確かめる
// 共有の文の最後の行は、§7 の形（「（{ルール名}のルール · PitchCountで記録 · DugoutTools）」など）に変えた。
// 比べる元（main）がまだ前の形（「（…のルール・PitchCount）」「（PitchCount）」）のときは、最後の行だけを外して比べる。
// 元が新しい形になったら（このPRのマージのあと）、自動で最後の行も比べる。新しい形そのものは pitchcount.lang.browser.test.js で確かめる
const isShareFootBase = baseRef => { const b = baselineFile(baseRef, "/PitchCount/app.js"); return !!b && String(b).includes("share.footNone"); };
const dropLastLine = text => typeof text === "string" ? text.split("\n").slice(0, -1).join("\n") : text;
// 英語版を足したので、日本語版の設定に「言語」の欄（英語版へのリンクと「記録は言語ごとに別に保存します」）が出る。
// 比べる元（main）の langs.js に英語の行がまだないときは、変えた後の画面からこの欄だけを外して比べる。
// 元に英語の行が入ったら（英語版のPRのマージのあと）、自動でこの欄も比べる。欄の中身は pitchcount.lang.browser.test.js・pitchcount.en.browser.test.js で確かめる
const isEnglishBase = baseRef => { const b = baselineFile(baseRef, "/PitchCount/langs.js"); return !!b && /code:\s*'en'/.test(String(b)); };
// 変えた後の画面から「言語」の欄を外す（描き直すたびに外す）
const DROP_LANG = `new MutationObserver(() => document.querySelectorAll("#main section.card").forEach(sec => {
  const h = sec.querySelector("h2"); if (h && h.textContent === "言語") sec.remove();
})).observe(document, { childList: true, subtree: true });`;
// スペイン語版を足したので、日本語版の設定の「言語」の欄に、スペイン語版へのリンク（Español）が増える。
// 比べる元（main）の langs.js にスペイン語の行がまだないときは、変えた後の画面からこのリンクだけを外して比べる。
// 元にスペイン語の行が入ったら（スペイン語版のPRのマージのあと）、自動でこのリンクも比べる。リンクの中身は pitchcount.es.browser.test.js で確かめる
const isSpanishBase = baseRef => { const b = baselineFile(baseRef, "/PitchCount/langs.js"); return !!b && /code:\s*'es'/.test(String(b)); };
const DROP_ES = `new MutationObserver(() => document.querySelectorAll('#main a[hreflang="es"]').forEach(a => a.remove()))
  .observe(document, { childList: true, subtree: true });`;
const isLittleAgeBase = baseRef => { const b = baselineFile(baseRef, "/PitchCount/app.js"); return !!b && String(b).includes("LLJP_CLS"); };
// 比べる元がまだ部門の版のときは、ほかのルールの画面でも、ルールの一覧のリトルリーグの説明と出典の一行だけが違う。
// その2つを、それぞれのページの表から取って同じ印に置きかえてから比べる（ほかの違いは今までどおり捕まえる）
async function maskLittle(page, captured) {
  const parts = await page.evaluate(() => {
    const ja = window.PC_RULE_TEXT && window.PC_RULE_TEXT.ja;
    if (ja) return [ja.rules.little.desc, ja.sources.find(x => x.startsWith("リトルリーグ："))];
    // 比べる元（段階3の前の版など）に表がないときは、画面の文から探す
    return [];
  });
  let text = JSON.stringify(captured);
  for (const part of parts.filter(Boolean)) {
    // 画面の HTML の形、文字だけ（innerText。リンクのタグを外した形）の両方を置きかえる
    const plain = part.replace(/<[^>]+>/g, "");
    for (const form of [part, plain]) text = text.split(JSON.stringify(form).slice(1, -1)).join("[リトルリーグの文]");
    // HTML の中では & や " が実体参照になっていることがある
    const html = part.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
    text = text.split(JSON.stringify(html).slice(1, -1)).join("[リトルリーグの文]");
  }
  return JSON.parse(text);
}

// 意図した変更：shared/popup.v1.js が、開いたシートへフォーカスを移すために付ける属性だけを外して比べる
const POPUP_FOCUS = ' tabindex="-1" style="outline: none;"';
const dropPopupFocus = html => html.replace('<div class="panel" role="dialog" aria-modal="true"' + POPUP_FOCUS + ">", '<div class="panel" role="dialog" aria-modal="true">');
// ポップアップを閉じると、shared/popup.v1.js が足した履歴を1つ戻す。戻り終わる前に次のページを開くと、その移動が取り消されるので待つ
const historySettled = page => page.waitForFunction(() => !(history.state && history.state.dtPopup));

async function capture(page, url, data) {
  await page.goto(url + "?fixture=" + encodeURIComponent(JSON.stringify(data)));
  await page.waitForSelector("#main nav.tabs, #main section");
  const out = { tabs: {}, share: null };
  for (const tab of TABS) {
    const button = page.locator(`[role="tab"][data-act="tab"][data-v="${tab}"]`);
    if (await button.count()) {
      await button.click();
      out.tabs[tab] = await page.locator("#main").innerHTML();
    }
  }
  out.body = await page.locator("body").innerText();
  // シート（確認・編集）の中身：段階2で文言を表に移したため、開いたときの画面も比べる
  out.sheets = {};
  const SHEETS = [
    ["history", '[data-act="addo"]'], ["history", '[data-act="edito"]'], ["count", '[data-act="adj"]'],
    ["settings", '[data-act="wipe"]'], ["board", 'details summary', '[data-act="editp"]']
  ];
  for (const [tab, ...clicks] of SHEETS) {
    const tabButton = page.locator(`[role="tab"][data-act="tab"][data-v="${tab}"]`);
    if (!(await tabButton.count())) continue;
    await tabButton.click();
    let ok = true;
    for (const sel of clicks) {
      const target = page.locator("#main " + sel).first();
      if (!(await target.count())) { ok = false; break; }
      await target.click();
    }
    if (!ok) continue;
    out.sheets[clicks.join(" ")] = dropPopupFocus(await page.locator("#sheet").innerHTML());
    const close = page.locator('#sheet [data-act="close"]').first();
    if (await close.count()) await close.click();
  }
  // AI相談の文：相談の種類ごとと、名前を伏せないとき
  out.consult = {};
  const boardTab = page.locator('[role="tab"][data-act="tab"][data-v="board"]');
  if (await boardTab.count()) await boardTab.click();
  if (await page.locator(".consult").count()) {
    for (const kind of ["ace", "share", "free", "plan"]) {
      await page.locator(`.consult [data-act="cq"][data-v="${kind}"]`).click();
      if (kind === "free") await page.locator("#cq-free").fill("田中は日曜に投げられる？");
      out.consult[kind] = await page.locator("#cq-text").inputValue();
    }
    await page.locator("#cq-hide").uncheck();
    out.consult.shown = await page.locator("#cq-text").inputValue();
    await page.locator("#cq-hide").check();
  }
  const shareBoard = page.locator('[data-act="tab"][data-v="board"]');
  if (await shareBoard.count()) {
    await shareBoard.first().click();
    const share = page.locator('[data-act="shareBoard"]');
    if (await share.count()) {
      await share.click();
      out.share = await page.locator("#sheet textarea").inputValue();
      await page.locator('#sheet [data-act="close"]').click();
    }
  }
  // 最後に試合を終えて、試合終了の共有の文（gameText()）を比べる（状態が変わるので最後に行う）
  const countTab = page.locator('[role="tab"][data-act="tab"][data-v="count"]');
  if (await countTab.count()) {
    await countTab.click();
    const finish = page.locator('[data-act="finish"]');
    if (await finish.count()) {
      await finish.click();
      await page.locator('#sheet [data-act="yes"]').click();
      out.game = await page.locator("#sheet textarea").inputValue();
      await page.locator('#sheet [data-act="close"]').click();
    }
  }
  await historySettled(page);
  return out;
}

// ページの中で、ルールの表示の文（RULE_TEXT）が、その言語で出すルールについてそろっているかを調べる。
// 開いた画面で使わなかった文（ほかのルールの区分名など）の欠けもここで捕まえる
function ruleTextProblems() {
  const out = [...(window.PC_RULE_MISSING_TEXT || [])];
  // 空白だけの文も欠けとして扱う
  const okText = x => typeof x === "string" && x.trim() !== "";
  const own = (o, k) => !!o && Object.prototype.hasOwnProperty.call(o, k);
  const all = window.PC_RULE_TEXT || {}, rules = window.PC_RULES || {};
  for (const [lang, table] of Object.entries(all)) {
    if (!table) { out.push(lang + ": 表がない"); continue; }
    if (!okText(table.checked)) out.push(lang + ": 確認日がない");
    if (!Array.isArray(table.sources) || !table.sources.length) out.push(lang + ": 出典がない");
    else table.sources.forEach((x, i) => { if (!okText(x)) out.push(lang + ": 出典 " + i + " が空"); });
    const order = Array.isArray(table.order) ? table.order : [];
    if (!order.length) out.push(lang + ": 出すルールがない");
    order.forEach((id, i) => { if (order.indexOf(id) !== i) out.push(lang + ":" + id + ": order に重複"); });
    if (order.indexOf("custom") < 0) out.push(lang + ": 「自分で決める」がない");
    for (const id of order) {
      const r = own(table.rules, id) ? table.rules[id] : null;
      if (!own(rules, id)) { out.push(lang + ":" + id + ": 計算がない"); continue; }
      if (!r) { out.push(lang + ":" + id + ": 文がない"); continue; }
      for (const f of ["name", "short", "desc"]) if (!okText(r[f])) out.push(lang + ":" + id + ": " + f + " がない");
      if (id !== "custom" && !(Array.isArray(r.lines) && r.lines.length)) out.push(lang + ":" + id + ": lines がない");
      if (Array.isArray(r.lines)) r.lines.forEach((x, i) => { if (!okText(x)) out.push(lang + ":" + id + ": lines " + i + " が空"); });
      for (const code of rules[id].classes || []) if (!r.classes || !okText(r.classes[code])) out.push(lang + ":" + id + ": 区分 " + (code || "（空）") + " の名前がない");
    }
  }
  return out;
}

// 投手のいない画面を見てから、チュートリアルを最後まで進めて、各カードの文を集める
async function captureTour(page, url, data) {
  await page.goto(url + "?fixture=" + encodeURIComponent(JSON.stringify(data)));
  await page.waitForSelector("#main section");
  const out = { empty: {}, tour: [] };
  for (const tab of TABS) {
    await page.locator(`[role="tab"][data-act="tab"][data-v="${tab}"]`).click();
    out.empty[tab] = await page.locator("#main").innerHTML();
  }
  await page.locator('[role="tab"][data-act="tab"][data-v="board"]').click();
  await page.locator('#main [data-act="tour"]').first().click();
  for (let i = 0; i < 20; i++) {
    await page.waitForSelector("#tour .tcard");
    out.tour.push(await page.locator("#tour .tcard").innerHTML());
    const nextButton = page.locator('#tour [data-act="tnext"]');
    if (!(await nextButton.count())) break;
    await nextButton.click();
  }
  out.main = await page.locator("#main").innerHTML();
  // 見本の投手の id は開くたびに変わるので、比べる前にそろえる
  return JSON.parse(JSON.stringify(out).replace(/data-id=\\"[A-Za-z0-9_-]+\\"/g, 'data-id=\\"x\\"'));
}

const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "application/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg"
};

// main の版の PitchCount/ の中のファイルを返す。main の版にないファイルは null（404 にする）
function baselineFile(baseRef, pathname) {
  let rel = decodeURIComponent(pathname.slice(1));
  if (rel.endsWith("/")) rel += "index.html";
  try {
    return execFileSync("git", ["show", `${baseRef}:${rel}`], { cwd: ROOT, maxBuffer: 64 * 1024 * 1024 });
  } catch {
    return null;
  }
}

// 画面を開かずに、app.js の中で使う key と UI_STRINGS.ja の表を突き合わせる。
// 比べるテストで開かないトーストや確認シート（試合終了・投手削除・控えの読み込みなど）の key の打ち間違いも捕まえる
test("PitchCount の t() の key がすべて UI_STRINGS.ja にあり、使わない key がない", () => {
  const src = readFileSync(new URL("../../PitchCount/app.js", import.meta.url), "utf8");
  const start = src.indexOf("const UI_STRINGS={");
  const jaStart = src.indexOf("ja:{", start);
  const jaEnd = src.indexOf("\n  }\n};", jaStart);
  assert.ok(start >= 0 && jaStart > start && jaEnd > jaStart, "app.js に UI_STRINGS.ja の表が見つからない");
  // 表の書き方は「1行に1つ、'key':'文',」（単一引用符）に決める。外れた行（1行に2つ・ダブルクォート・
  // 文字列のつなぎ合わせなど）があったら失敗にする。こうすると、行頭の key だけを数えれば重複を見逃さない
  // 字下げの数・コロンの前後の空白・行末のコメント・コメントだけの行は許す（段階3で表を足しやすくするため）
  const rows = src.slice(jaStart + "ja:{".length, jaEnd).split("\n").filter(line => line.trim() && !/^\s*\/\//.test(line));
  const ROW = /^\s*'([a-zA-Z0-9._-]+)'\s*:\s*'(?:[^'\\]|\\.)*'\s*,?\s*(?:\/\/.*)?$/;
  assert.deepEqual(rows.filter(line => !ROW.test(line)), [], "UI_STRINGS.ja の書き方（1行に1つ、'key':'文',）から外れた行がある");
  const keys = rows.map(line => ROW.exec(line)[1]);
  const table = new Set(keys);
  // 表の中で同じ key を2回書くと、あとの文が前の文を黙って上書きするので、重複も失敗にする
  assert.deepEqual(keys.filter((k, i) => keys.indexOf(k) !== i).sort(), [], "UI_STRINGS.ja の中で同じ key が重複している");
  // t() の定義の行（function t(key,vars)）は呼び出しではないので、確かめる前に外す
  const code = (src.slice(0, start) + src.slice(jaEnd)).replace(/\bfunction t\(key,vars\)/, "function t__def()");
  assert.ok(!/\bfunction t\(/.test(code), "t() の定義が見つからないか、形が変わった（定義の行を外す処理を直す）");
  const used = new Set([...code.matchAll(/\bt\('([^']+)'/g)].map(m => m[1]));
  // banWhy() は t(b.key) で呼ぶので、ban={key:'…'} の key も使うものに入れる
  for (const m of code.matchAll(/\bkey:'([^']+)'/g)) used.add(m[1]);
  // 文字の key 以外で t() を呼んでいる所は、banWhy() の t(b.key) だけ（ほかに増えたら、ここで分かる）
  const dynamic = [...code.matchAll(/\bt\((?!')([^,)]*)/g)].map(m => m[1]);
  assert.deepEqual(dynamic, ["b.key"], "文字でない key で t() を呼んでいる所が増えた");
  assert.deepEqual([...used].filter(k => !table.has(k)).sort(), [], "UI_STRINGS.ja にない key を使っている");
  assert.deepEqual([...table].filter(k => !used.has(k)).sort(), [], "UI_STRINGS.ja にあって、どこでも使っていない key");
});

test("PitchCount の日本語版の画面が、main の版と同じ", { timeout: 5 * 60 * 1000 }, async function () {
  const baseRef = process.env.GITHUB_REF === "refs/heads/main"
    ? "HEAD^"
    : `origin/${process.env.GITHUB_BASE_REF || "main"}`;
  const currentServer = await startServer(ROOT);
  const currentOrigin = `http://127.0.0.1:${currentServer.address().port}`;
  // PitchCount/ の中は main の版から出し、そのほか（shared/ など）は今の版から出す（共通部品の変更は、このテストの対象外）
  const baselineServer = http.createServer(async (req, res) => {
    try {
      const pathname = new URL(req.url, "http://localhost").pathname;
      if (pathname.startsWith("/PitchCount/")) {
        const body = baselineFile(baseRef, pathname);
        if (!body) {
          res.writeHead(404, { "cache-control": "no-store" });
          res.end("not in base");
          return;
        }
        const ext = (pathname.endsWith("/") ? ".html" : pathname.slice(pathname.lastIndexOf(".")));
        res.writeHead(200, { "content-type": TYPES[ext] || "application/octet-stream", "cache-control": "no-store" });
        res.end(body);
        return;
      }
      const upstream = await fetch(currentOrigin + req.url);
      res.writeHead(upstream.status, {
        "content-type": upstream.headers.get("content-type") || "application/octet-stream",
        "cache-control": "no-store"
      });
      res.end(Buffer.from(await upstream.arrayBuffer()));
    } catch (error) {
      res.writeHead(500);
      res.end(String(error));
    }
  });
  await new Promise(resolve => baselineServer.listen(0, "127.0.0.1", resolve));
  const baselineUrl = `http://127.0.0.1:${baselineServer.address().port}/PitchCount/`;
  const currentUrl = `${currentOrigin}/PitchCount/`;
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ timezoneId: "Asia/Tokyo", viewport: { width: 375, height: 844 }, serviceWorkers: "block" });
    await context.addInitScript(() => {
      const value = new URLSearchParams(location.search).get("fixture");
      // 日本語版は pitchcount-v1、試験用の英語の行は pitchcount-en-v1 に保存する（保存キーは言語ごと）
      if (value) for (const key of ["pitchcount-v1", "pitchcount-en-v1"]) localStorage.setItem(key, value);
    });
    const errors = [];
    const littleComparable = isLittleAgeBase(baseRef);
    const footComparable = isShareFootBase(baseRef);
    const langComparable = isEnglishBase(baseRef);
    const esComparable = isSpanishBase(baseRef);
    for (const [rule, cls] of CASES) {
      if (rule === "little" && !littleComparable) continue;
      const before = await context.newPage();
      const after = await context.newPage();
      if (!langComparable) await after.addInitScript(DROP_LANG);
      if (!esComparable) await after.addInitScript(DROP_ES);
      before.on("pageerror", error => errors.push(`base: ${error.message}`));
      after.on("pageerror", error => errors.push(`changed: ${error.message}`));
      await before.clock.install({ time: NOW });
      await after.clock.install({ time: NOW });
      const data = fixture(rule, cls);
      let [expected, actual] = await Promise.all([capture(before, baselineUrl, data), capture(after, currentUrl, data)]);
      if (!littleComparable) [expected, actual] = await Promise.all([maskLittle(before, expected), maskLittle(after, actual)]);
      if (!footComparable) for (const x of [expected, actual]) { x.share = dropLastLine(x.share); x.game = dropLastLine(x.game); }
      assert.deepEqual(dropUpdated(actual), dropUpdated(expected), `PitchCount の画面が変わった（rule=${rule || "なし"} cls=${cls || "なし"}）`);
      assert.deepEqual(await after.evaluate(() => window.PC_UI_MISSING_STRINGS || []), [], "画面の文言の表に欠けた key がある");
      assert.deepEqual(await after.evaluate(ruleTextProblems), [], "ルールの表示の文（RULE_TEXT）に欠けがある");
      await before.close();
      await after.close();
    }
    // 投手のいない画面と、見本で体験する（チュートリアル）の案内の文
    for (const rule of ["gakudo", "little"]) {
      if (rule === "little" && !littleComparable) continue;
      const before = await context.newPage();
      const after = await context.newPage();
      if (!langComparable) await after.addInitScript(DROP_LANG);
      if (!esComparable) await after.addInitScript(DROP_ES);
      before.on("pageerror", error => errors.push(`base: ${error.message}`));
      after.on("pageerror", error => errors.push(`changed: ${error.message}`));
      await before.clock.install({ time: NOW });
      await after.clock.install({ time: NOW });
      const data = { v: 1, rule, custom: { day: "", two: "", week: "" }, players: [], outings: [], live: null };
      let [expected, actual] = await Promise.all([captureTour(before, baselineUrl, data), captureTour(after, currentUrl, data)]);
      if (!littleComparable) [expected, actual] = await Promise.all([maskLittle(before, expected), maskLittle(after, actual)]);
      assert.deepEqual(dropUpdated(actual), dropUpdated(expected), `投手のいない画面かチュートリアルが変わった（rule=${rule}）`);
      assert.deepEqual(await after.evaluate(() => window.PC_UI_MISSING_STRINGS || []), [], "画面の文言の表に欠けた key がある");
      await before.close();
      await after.close();
    }
    // ほかの言語の表が一部だけ欠けているとき・表がオブジェクトでないときに、記録して日本語に倒れることを確かめる。
    // 入口の lang を en にし、langs.js に en の行と、壊れた表を足したページで開く（UI の文言は en の表がないので日本語に倒れる）
    const BROKEN = {
      partial: { rules: { little: { name: "Little League", lines: ["", "x"], classes: { u12: "Ages 11-12", u10: "" } }, custom: { name: "Custom" } } },
      text: "not a table",
      empty: {},
      badOrder: { checked: "2026-12-25", sources: ["src"], order: ["nope", "nope"], rules: {} },
      spaces: { checked: " ", sources: [" "], order: ["constructor", "little", "toString", "custom"],
        rules: { little: { name: " ", short: " ", desc: " ", lines: [" "], classes: { u12: " ", u10: " ", u8: " ", u14: " " } }, custom: { name: "Custom", short: " ", desc: " " } } }
    };
    for (const [name, table] of Object.entries(BROKEN)) {
      const page = await context.newPage();
      page.on("pageerror", error => errors.push(`broken ${name}: ${error.message}`));
      await page.route(/\/PitchCount\/(index\.html)?(\?.*)?$/, async route => {
        const response = await route.fetch();
        route.fulfill({ response, body: (await response.text()).replace('<html lang="ja">', '<html lang="en">') });
      });
      await page.route(/\/PitchCount\/langs\.js$/, async route => {
        const response = await route.fetch();
        route.fulfill({ response, body: (await response.text()) +
          `\nwindow.PC_TEST_RULES=${JSON.stringify(table)};window.PC_LANGS=window.PC_LANGS.filter(x=>x.code!=='en');window.PC_LANGS.push({code:'en',storageKey:'pitchcount-en-v1',ui:null,rules:'PC_TEST_RULES'});` });
      });
      await page.clock.install({ time: NOW });
      const data = fixture("little", "u10");
      await capture(page, currentUrl, data);
      const missing = await page.evaluate(() => window.PC_RULE_MISSING_TEXT);
      await page.locator('[role="tab"][data-act="tab"][data-v="settings"]').click();
      const settingsText = await page.locator("#main").innerText();
      await page.locator('[role="tab"][data-act="tab"][data-v="board"]').click();
      const consultText = await page.locator("#cq-text").inputValue();
      assert.ok(missing.length > 0, `壊れた表（${name}）の欠けが記録されていない`);
      assert.ok(!/undefined/.test(settingsText + consultText), `壊れた表（${name}）で undefined が出た`);
      assert.match(settingsText, /2026年11月26日|2026-12-25/, `壊れた表（${name}）で確認日が出ない`);
      await page.locator('[role="tab"][data-act="tab"][data-v="settings"]').click();
      assert.ok(await page.locator("#main .rules .rule").count() > 0, `壊れた表（${name}）で出すルールが0件`);
      assert.ok(await page.locator("#main .src li").count() > 0, `壊れた表（${name}）で出典が0件`);
      if (name === "partial") {
        for (const key of ["en:checked", "en:sources", "en:order", "en:little:short", "en:little:desc", "en:little:lines", "en:little:u10", "en:custom:short"]) {
          assert.ok(missing.includes(key), `壊れた表（partial）で ${key} が記録されていない: ${missing.join(", ")}`);
        }
        assert.match(consultText, /- 1日の上限（リトル年齢）：8歳以下50球/, "lines が欠けたとき、AI相談の上限の行が日本語に倒れていない");
      }
      if (name === "text" || name === "empty") assert.ok(missing.includes(name === "text" ? "en" : "en:checked"), `壊れた表（${name}）の記録: ${missing.join(", ")}`);
      if (name === "spaces") {
        for (const key of ["en:checked", "en:sources", "en:order:constructor", "en:order:toString", "en:little:name", "en:little:short", "en:little:desc", "en:little:lines", "en:little:u10", "en:custom:short", "en:custom:desc"]) {
          assert.ok(missing.includes(key), `空白だけの表（spaces）で ${key} が記録されていない: ${missing.join(", ")}`);
        }
        const ids = await page.evaluate(() => [...document.querySelectorAll("#main .rules .rule")].map(b => b.dataset.v));
        assert.deepEqual(ids, ["little", "custom"], "order の未知の id（constructor・toString）が出すルールに入った");
      }
      if (name === "badOrder") assert.ok(missing.includes("en:order"), `order に計算のあるルールがないときの記録: ${missing.join(", ")}`);
      await page.close();
    }
    assert.deepEqual(errors, [], "ブラウザのエラー");
    await context.close();
  } finally {
    await browser.close();
    await new Promise(resolve => baselineServer.close(resolve));
    await new Promise(resolve => currentServer.close(resolve));
  }
});

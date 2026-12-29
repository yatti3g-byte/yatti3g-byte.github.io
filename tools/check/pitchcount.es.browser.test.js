// PitchCount のスペイン語版（/PitchCount/es/）を確かめる（多言語化の段階5。Brief #198）。英語版のテストと同じ形。
// - 画面の文言がすべてスペイン語の表から出る（表の欠けがなく、画面に日本語が出ない）
// - スペイン語版のルールの文と出典がそろっている（PC_RULE_MISSING_TEXT が空、表の項目がそろう）。出すルールは Pequeñas Ligas と自分で決める
// - 日付は「3/5 (dom)」（日/月）、共有の文の最後の行は「(Reglas de Pequeñas Ligas · Registrado con PitchCount · DugoutTools)」
// - 保存キーは pitchcount-es-v1。日本語版・英語版の記録は出さない
// - 使い方ページ（es/help.html）に日本語が出ず、§6 のデータの扱いの見出しがある
// - シリーズ一覧で PitchCount に (solo en japonés) を付けない。日本語版・英語版の設定の言語の欄に Español が出る
// - 呼びかけは男女どちらにも読める書き方（BaseballDecode/GLOSSARY.md）
// 見る場面：初めて開いた画面・チュートリアル・2つのルール（Pequeñas Ligas・自分で決める）の4つのタブ・
// シート・AI相談の4種類と名前を伏せないとき・登板可否の共有・試合終了の共有
import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const NOW = new Date("2026-05-03T18:00:00Z"); // メキシコシティで 2026-05-03（日）12:00
const JA = /[\u3000-\u30ff\u3400-\u9fff\uff01-\uff60]/; // 全角の空白と句読点・ひらがな・カタカナ・漢字・全角の記号
const TABS = ["board", "count", "history", "settings"];

const data = (rule, cls) => ({
  v: 1, rule, custom: { day: "80", two: "120", week: "" },
  players: [
    { id: "p1", name: "Alex", no: "18", cls },
    { id: "p2", name: "Ben", no: "7", cls },
    { id: "p3", name: "Chris", no: "3", cls }
  ],
  outings: [
    { id: "o1", pid: "p1", date: "2026-05-02", n: 40, opp: "Tigers" },
    { id: "o2", pid: "p2", date: "2026-05-01", n: 10, opp: "Tigers" },
    { id: "o3", pid: "p2", date: "2026-05-02", n: 10, opp: "Hawks" },
    { id: "o4", pid: "p3", date: "2026-04-28", n: 70, opp: "Hawks" }
  ],
  live: null
});

// 画面に日本語がないことを確かめる。言語の切りかえの「日本語」のリンク（lang="ja"）だけは日本語のままでよい
function assertNoJapanese(text, where) {
  const lines = String(text).split("\n").filter(line => JA.test(line.replace(/日本語/g, "")));
  assert.deepEqual(lines, [], `${where} に日本語が出た`);
}

async function open(context, url, seed) {
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  await page.addInitScript(value => {
    if (sessionStorage.getItem("seeded")) return;
    sessionStorage.setItem("seeded", "1");
    localStorage.clear();
    // 日本語版・英語版の記録（スペイン語版の画面には出ないはず）
    localStorage.setItem("pitchcount-v1", JSON.stringify({ v: 1, rule: "gakudo", custom: { day: "", two: "", week: "" }, players: [{ id: "j1", name: "日本の投手", no: "1", cls: "" }], outings: [], live: null }));
    localStorage.setItem("pitchcount-en-v1", JSON.stringify({ v: 1, rule: "pitchsmart", custom: { day: "", two: "", week: "" }, players: [{ id: "e1", name: "English Pitcher", no: "1", cls: "u12" }], outings: [], live: null }));
    if (value) localStorage.setItem("pitchcount-es-v1", value);
  }, seed ? JSON.stringify(seed) : null);
  await page.clock.install({ time: NOW });
  await page.goto(url);
  await page.waitForSelector("#main section");
  return { page, errors };
}

const tab = (page, v) => page.locator(`[role="tab"][data-act="tab"][data-v="${v}"]`).click();
async function sheetText(page) {
  const sheet = page.locator("#sheet");
  const areas = await sheet.locator("textarea").evaluateAll(list => list.map(x => x.value));
  return (await sheet.innerText()) + "\n" + areas.join("\n");
}

test("PitchCount のスペイン語版の画面（文言・ルールの文・日付・共有の文・保存キー）", { timeout: 8 * 60 * 1000 }, async () => {
  const server = await startServer(ROOT);
  const url = `http://127.0.0.1:${server.address().port}/PitchCount/es/`;
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ timezoneId: "America/Mexico_City", viewport: { width: 375, height: 844 }, serviceWorkers: "block", locale: "es-MX" });

    // 初めて開いた画面とチュートリアル
    {
      const { page, errors } = await open(context, url, null);
      assert.equal(await page.evaluate(() => document.documentElement.lang), "es-419");
      assertNoJapanese(await page.locator("body").innerText(), "初めて開いた画面");
      const rules = await page.locator('#main [data-act="rule"]').evaluateAll(list => list.map(b => b.dataset.v));
      assert.deepEqual(rules, ["llus", "custom"], "スペイン語版で出すルール");
      await page.locator('#main [data-act="rule"][data-v="llus"]').click();
      assertNoJapanese(await page.locator("body").innerText(), "ルールを選んだあと");
      await page.locator('#main [data-act="tour"]').first().click();
      for (let i = 0; i < 20; i++) {
        await page.waitForSelector("#tour .tcard");
        assertNoJapanese(await page.locator("#tour").innerText(), `チュートリアル ${i + 1}`);
        assertNoJapanese(await page.locator("body").innerText(), `チュートリアル ${i + 1} の画面`);
        const next = page.locator('#tour [data-act="tnext"]');
        if (!(await next.count())) break;
        await next.click();
      }
      assert.match(await page.locator("#main").innerText(), /Muestra Álex/, "見本の投手の名前");
      await page.locator('#tour [data-act="sdel"]').click();
      assertNoJapanese(await page.locator("body").innerText(), "見本を消したあと");
      assert.deepEqual(await page.evaluate(() => window.PC_UI_MISSING_STRINGS), [], "スペイン語の表に欠けた key がある");
      assert.deepEqual(errors, [], "ブラウザのエラー");
      await page.close();
    }

    for (const [rule, cls] of [["llus", "u12"], ["llus", "u16"], ["custom", ""]]) {
      const name = `${rule}/${cls || "なし"}`;
      const { page, errors } = await open(context, url, data(rule, cls));
      const main = await page.locator("#main").innerText();
      assert.match(main, /Alex/, `${name}：スペイン語版の記録を読んでいない`);
      assert.doesNotMatch(main, /日本の投手|English Pitcher/, `${name}：日本語版・英語版の記録が出た`);
      assert.match(main, /3\/5 \(dom\)/, `${name}：日付の形`);
      for (const v of TABS) {
        await tab(page, v);
        assertNoJapanese(await page.locator("body").innerText(), `${name} の ${v}`);
      }
      // 設定：出典と確認日、言語の切りかえ
      await tab(page, "settings");
      const settings = await page.locator("#main").innerText();
      assert.match(settings, /Fuentes de las reglas \(revisadas el 29 de diciembre de 2026\)/, `${name}：出典の見出し`);
      assert.equal(await page.locator('#main a[hreflang="ja"]').getAttribute("href"), "/PitchCount/");
      assert.equal(await page.locator('#main a[hreflang="en"]').getAttribute("href"), "/PitchCount/en/");
      assert.match(settings, /Los registros se guardan por separado para cada idioma/);
      // シート
      for (const [t, ...clicks] of [["history", '[data-act="addo"]'], ["history", '[data-act="edito"]'], ["settings", '[data-act="wipe"]'], ["board", "details summary", '[data-act="editp"]']]) {
        await tab(page, t);
        for (const sel of clicks) await page.locator("#main " + sel).first().click();
        assertNoJapanese(await sheetText(page), `${name} のシート ${clicks.join(" ")}`);
        await page.locator('#sheet [data-act="close"]').first().click();
      }
      // AI相談
      await tab(page, "board");
      for (const kind of ["plan", "ace", "share", "free"]) {
        await page.locator(`.consult [data-act="cq"][data-v="${kind}"]`).click();
        if (kind === "free") await page.locator("#cq-free").fill("¿Quién debería abrir el domingo?");
        const q = await page.locator("#cq-text").inputValue();
        assertNoJapanese(q, `${name} の AI相談（${kind}）`);
        assert.match(q, /Responde en español/, `${name}：AI相談の答え方`);
      }
      await page.locator("#cq-hide").uncheck();
      assertNoJapanese(await page.locator("#cq-text").inputValue(), `${name} の AI相談（名前を出す）`);
      assertNoJapanese(await page.locator(".consult").innerText(), `${name} の AI相談の欄`);
      assert.match(await page.locator(".consult").innerText(), /Los jugadores con dolor o molestias en el hombro o el codo no deben consultar a la IA ni lanzar\./, "安全の文（DUGOUTTOOLS.md §7 のスペイン語の形）");
      // 登板可否の共有
      await page.locator('#main [data-act="shareBoard"]').click();
      const board = await page.locator("#sheet textarea").inputValue();
      assertNoJapanese(await sheetText(page), `${name} の登板可否の共有`);
      const foot = { llus: "(Reglas de Pequeñas Ligas · Registrado con PitchCount · DugoutTools)", custom: "(Límites propios · Registrado con PitchCount · DugoutTools)" }[rule];
      assert.equal(board.split("\n").at(-1), foot, `${name}：共有の文の最後の行`);
      assert.match(board, /^\[Quién puede lanzar\] 3\/5 \(dom\)/, `${name}：共有の文の1行目`);
      assert.equal(await page.locator("#sheet .linebtn").count(), 0, "スペイン語版に LINE のボタンを出さない");
      await page.locator('#sheet [data-act="close"]').click();
      // 試合で数えて、試合終了の共有
      await tab(page, "count");
      await page.locator("#main form button.primary").click();
      // 先発（Alex）は休養日なので、確かめるシートが出る
      if (await page.locator('#sheet [data-act="yes"]').waitFor({ timeout: 2000 }).then(() => true, () => false)) {
        assertNoJapanese(await sheetText(page), `${name} の先発の確認`);
        await page.locator('#sheet [data-act="yes"]').click();
      }
      // 投げている投手が決まっていないときは、投げられる Chris を選ぶ
      if (!(await page.locator('#main [data-act="plus"]').count())) await page.locator('#main [data-act="cur"]', { hasText: "Chris" }).first().click();
      for (let i = 0; i < 3; i++) { await page.locator('#main [data-act="plus"]').click(); await page.clock.runFor(500); }
      assertNoJapanese(await page.locator("body").innerText(), `${name} の数える画面`);
      await page.locator('#main [data-act="adj"]').click();
      assertNoJapanese(await sheetText(page), `${name} の球数を直すシート`);
      await page.locator('#sheet [data-act="close"]').click();
      await page.locator('#main [data-act="finish"]').click();
      assertNoJapanese(await sheetText(page), `${name} の試合終了の確認`);
      await page.locator('#sheet [data-act="yes"]').click();
      const game = await page.locator("#sheet textarea").inputValue();
      assertNoJapanese(game, `${name} の試合終了の共有`);
      assert.equal(game.split("\n").at(-1), foot, `${name}：試合終了の共有の文の最後の行`);
      await page.locator('#sheet [data-act="close"]').click();
      // 保存キー
      const saved = JSON.parse(await page.evaluate(() => localStorage.getItem("pitchcount-es-v1")));
      assert.equal(saved.rule, rule);
      assert.equal(JSON.parse(await page.evaluate(() => localStorage.getItem("pitchcount-v1"))).players[0].name, "日本の投手", "日本語版の記録を書きかえた");
      assert.equal(JSON.parse(await page.evaluate(() => localStorage.getItem("pitchcount-en-v1"))).players[0].name, "English Pitcher", "英語版の記録を書きかえた");
      // 表の欠け
      assert.deepEqual(await page.evaluate(() => window.PC_UI_MISSING_STRINGS), [], `${name}：スペイン語の表に欠けた key がある`);
      assert.deepEqual(await page.evaluate(() => window.PC_RULE_MISSING_TEXT), [], `${name}：スペイン語のルールの文に欠けがある`);
      // ページ全体が横にはみ出さない
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= 375), `${name}：375px幅で横にはみ出した`);
      assert.deepEqual(errors, [], `${name}：ブラウザのエラー`);
      await page.close();
    }

    // スペイン語のルールの表の項目がそろっている（画面で使わなかった区分名なども含めて）
    {
      const { page } = await open(context, url, null);
      const problems = await page.evaluate(async () => {
        // 英語の表（日本語の表と同じ key がそろっていることを pitchcount.en.browser.test.js で確かめている）を読みこんで比べる
        const w = {}; new Function("window", await (await fetch("/PitchCount/data/en/ui.js")).text())(w);
        window.PC_UI_EN = w.PC_UI_EN;
        const out = [], table = window.PC_RULES_ES, rules = window.PC_RULES, ok = x => typeof x === "string" && x.trim() !== "";
        if (!table) return ["表がない"];
        if (!ok(table.checked)) out.push("確認日");
        if (!Array.isArray(table.sources) || !table.sources.length || !table.sources.every(ok)) out.push("出典");
        for (const id of table.order) {
          const r = table.rules[id];
          if (!Object.prototype.hasOwnProperty.call(rules, id)) out.push(id + "：計算がない");
          for (const f of ["name", "short", "desc"]) if (!r || !ok(r[f])) out.push(id + "：" + f);
          if (id !== "custom" && !(r.lines && r.lines.length && r.lines.every(ok))) out.push(id + "：lines");
          for (const code of rules[id].classes || []) if (!r.classes || !ok(r.classes[code])) out.push(id + "：区分 " + code);
        }
        // スペイン語版に日本のルールを出さない
        for (const id of table.order) if (["gakudo", "chu", "koko", "boys", "little"].includes(id)) out.push(id + "：日本のルール");
        // スペイン語の表の文に日本語がない
        if (/[\u3040-\u30ff\u3400-\u9fff]/.test(JSON.stringify(table))) out.push("日本語の文がある");
        if (/[\u3040-\u30ff\u3400-\u9fff]/.test(JSON.stringify(window.PC_UI_ES))) out.push("画面の文言に日本語がある");
        // 画面の文言の key が英語の表と同じ（UI_STRINGS は app.js の const なので、英語の表の key と比べる）
        const ek = Object.keys(window.PC_UI_EN || {}).sort().join(","), sk = Object.keys(window.PC_UI_ES).sort().join(",");
        if (!window.PC_UI_EN || ek !== sk) out.push("画面の文言の key が英語の表と違う");
        // {name} の印が英語の表と同じ
        for (const k of Object.keys(window.PC_UI_ES)) {
          const m = x => (String(x).match(/\{\w+\}/g) || []).sort().join(",");
          if (window.PC_UI_EN && m(window.PC_UI_EN[k]) !== m(window.PC_UI_ES[k])) out.push(k + "：{name} の印が違う");
        }
        // 呼びかけは男女どちらにも読める書き方（BaseballDecode/GLOSSARY.md）
        const gendered = /¿Eres nuev[oa]s?\?|\b(?:estás|eres|sé) (?:listo|nuevo|seguro|preparado|bienvenido)s?\b|\bbienvenidos?\b|\bniños?\b|\bniñas?\b|\bhijos?\b|\bhijas?\b/i;
        for (const [k, v] of Object.entries(window.PC_UI_ES)) if (gendered.test(v)) out.push(k + "：男女どちらにも読める書き方にする");
        for (const v of JSON.stringify(table).match(/"[^"]*"/g)) if (gendered.test(v)) out.push("ルールの文：男女どちらにも読める書き方にする " + v.slice(0, 40));
        return out;
      });
      assert.deepEqual(problems, [], "スペイン語のルールの表と画面の文言の表");
      // シリーズ一覧：PitchCount に「日本語だけ」の印を付けない（日本語だけの TapScorebook には付く）
      await page.waitForSelector("#dt-series a, #dt-series b");
      const series = await page.locator("#dt-series").innerText();
      assert.doesNotMatch(series, /PitchCount\s*\(solo en japonés\)/);
      assert.doesNotMatch(series, /TapScore\s*\(solo en japonés\)/);
      assert.match(series, /TapScorebook\s*\(solo en japonés\)/);
      // ほかのアプリのスペイン語版のシリーズ一覧から、PitchCount のスペイン語版へ（自分のページでは、自分はリンクにならない）
      const bd = await context.newPage();
      await bd.goto(url.replace("/PitchCount/es/", "/BaseballDecode/es/"));
      await bd.waitForSelector("#dt-series a", { state: "attached" });
      const hrefs = await bd.$$eval("#dt-series a", as => as.map(a => a.getAttribute("href")));
      assert.ok(hrefs.some(h => h.endsWith("/PitchCount/es/")), "シリーズ一覧の PitchCount はスペイン語版を指す：" + hrefs.join(" "));
      await bd.close();
      await page.close();
    }

    // 使い方ページ
    {
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", error => errors.push(error.message));
      await page.goto(url + "help.html");
      await page.waitForSelector("#dt-series a, #dt-series b");
      const text = await page.locator("body").innerText();
      assertNoJapanese(text, "スペイン語の使い方ページ");
      for (const h of ["Dónde se procesa", "Qué se guarda en este dispositivo", "Cuándo se conecta a internet"]) {
        assert.ok(await page.locator(`h3:text-is("${h}")`).count(), `使い方ページの見出し ${h}`);
      }
      assert.match(text, /Los registros se guardan por separado para cada idioma/);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= 375), "使い方ページが375px幅で横にはみ出した");
      assert.deepEqual(errors, []);
      await page.close();
    }

    // 日本語版・英語版：設定の言語の欄に Español が出る。6つのページの hreflang がそろう
    {
      const base = url.replace(/es\/$/, "");
      for (const [path, other] of [["", "en"], ["en/", "ja"]]) {
        const { page } = await open(context, base + path, null);
        await page.locator('[role="tab"][data-act="tab"][data-v="settings"]').click();
        const es = page.locator('#main a[hreflang="es"]');
        assert.equal(await es.getAttribute("href"), "/PitchCount/es/", path + " の言語の欄");
        assert.equal(await es.innerText(), "Español");
        assert.equal(await page.locator(`#main a[hreflang="${other}"]`).count(), 1);
        await page.close();
      }
      const SITE = "https://yatti3g-byte.github.io/PitchCount/";
      for (const [path, pg] of [["", ""], ["en/", ""], ["es/", ""], ["help.html", "help.html"], ["en/help.html", "help.html"], ["es/help.html", "help.html"]]) {
        const page = await context.newPage();
        await page.goto(base + path);
        const alt = await page.$$eval('link[rel="alternate"][hreflang]', ls => ls.map(l => l.getAttribute("hreflang") + "=" + l.getAttribute("href")).sort());
        assert.deepEqual(alt, [`en=${SITE}en/${pg}`, `es=${SITE}es/${pg}`, `ja=${SITE}${pg}`, `x-default=${SITE}${pg}`], path + " の hreflang");
        assert.equal(await page.$eval('link[rel="canonical"]', l => l.getAttribute("href")), SITE + path, path + " の canonical");
        await page.close();
      }
      // sw.js の FILES がすべて取れる。スペイン語の共有画像は 1200×630
      const page = await context.newPage();
      await page.goto(base + "es/help.html");
      const sw = await page.evaluate(async () => {
        const t = await (await fetch("/PitchCount/sw.js")).text();
        const files = JSON.parse(t.match(/const FILES = (\[[^\]]*\])/)[1].replace(/'/g, '"'));
        const status = [];
        for (const f of files) { const r = await fetch(new URL(f, location.origin + "/PitchCount/").href); status.push(f + "=" + r.status); }
        const img = new Image(); img.src = "/PitchCount/es/og.jpg"; await img.decode();
        return { files, status, og: [img.naturalWidth, img.naturalHeight] };
      });
      for (const f of ["./es/", "./es/index.html", "./es/help.html", "./es/og.jpg", "./data/es/ui.js", "./data/es/rules.js"]) assert.ok(sw.files.includes(f), "sw.js の FILES に " + f);
      sw.status.forEach(s => assert.match(s, /=200$/, s));
      assert.deepEqual(sw.og, [1200, 630]);
      await page.close();
    }
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
});

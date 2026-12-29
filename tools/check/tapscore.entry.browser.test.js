// TapScore 英語版の入口（/TapScore/en/。TapScore/I18N.md 段階4e）を確かめる。
// - 入口を開くと英語版として動く（言語・保存キーの接頭辞・速報の送り方）。英語の表から日本語に倒れた項目がなく、ホームと1分体験に日本語の字が出ない
// - 使い方ページへのリンクは英語の使い方ページ。英語の使い方ページに日本語の字が出ない（日本語版へのリンクの「日本語」を除く）
// - 4つのページ（日本語・英語の入口と使い方ページ）の hreflang がそろっている。canonical は自分のURL
// - 使い方ページの「データの扱い」の見出しは DUGOUTTOOLS.md §6 の固定文
// - sw.js の FILES がすべて取れる（英語の入口・使い方ページ・共有画像・言語別データを含む）。英語の共有画像は 1200×630
// - シリーズの一覧（shared/series.js）：英語のページでは、TapScore のリンクが英語版を指し、(Japanese only) が付かない
import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const JP = /[\u3040-\u30ff\u3400-\u9fff]/;
const SITE = "https://yatti3g-byte.github.io";

test("TapScore 英語版の入口（/TapScore/en/）", { timeout: 180000 }, async () => {
  const server = await startServer(ROOT);
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ timezoneId: "America/New_York", viewport: { width: 375, height: 844 }, serviceWorkers: "block" });

    // 入口
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.goto(base + "/TapScore/en/");
    await page.waitForSelector("#main *");
    const info = await page.evaluate(async () => {
      const jp = /[\u3040-\u30ff\u3400-\u9fff]/, out = [];
      const grab = w => { const t = (document.getElementById("main").textContent || "") + (document.getElementById("about") || {}).textContent; const m = t.match(new RegExp(".{0,20}" + jp.source + "+.{0,20}", "g")); if (m) out.push(w + "：" + m.slice(0, 3).join(" ／ ")); };
      grab("ホーム");
      const help = document.querySelector('a[href="help.html"]');
      acts.demo(); await new Promise(r => setTimeout(r, 50)); grab("1分体験");
      return { lang: UI_LANG, engine: ENGINE_LANG, prefix: STORE_PREFIX, share: SHARE_MODE, reader: READER_IMPORT, help: help ? help.href : "",
        title: document.title, htmlLang: document.documentElement.lang, out,
        uiMissing: window.TS_UI_MISSING_STRINGS.slice(), engineMissing: window.TS_ENGINE_MISSING.slice() };
    });
    assert.deepEqual([info.lang, info.engine, info.prefix, info.share, info.reader, info.htmlLang], ["en", "en", "tapscore-en-", "native", false, "en"]);
    assert.doesNotMatch(info.title, JP);
    assert.deepEqual(info.out, [], "英語版のホームと1分体験に日本語の字が出ない");
    assert.deepEqual(info.uiMissing, [], "画面の文言で日本語に倒れた項目がない");
    assert.deepEqual(info.engineMissing, [], "試合の文の言葉で日本語に倒れた項目がない");
    assert.equal(info.help, base + "/TapScore/en/help.html");
    const keys = await page.evaluate(() => Object.keys(localStorage));
    keys.filter(k => k.startsWith("tapscore")).forEach(k => assert.ok(k.startsWith("tapscore-en-"), k + " は tapscore-en- で始まる"));
    // シリーズの一覧
    await page.waitForSelector("#dt-series a", { state: "attached" });
    const series = await page.locator("#dt-series").textContent();
    assert.doesNotMatch(series, /TapScore\s*\(Japanese only\)/);
    assert.deepEqual(errors, []);
    await page.close();

    // 英語版の PitchCount のシリーズの一覧から、TapScore の英語版へ
    const pc = await context.newPage();
    await pc.goto(base + "/PitchCount/en/");
    await pc.waitForSelector("#dt-series a", { state: "attached" });
    const hrefs = await pc.$$eval("#dt-series a", as => as.map(a => a.getAttribute("href")));
    assert.ok(hrefs.some(h => /\/TapScore\/en\/$/.test(h)), "英語のページのシリーズの一覧で、TapScore は英語版を指す：" + hrefs.join(" "));
    await pc.close();

    // 使い方ページと hreflang
    const pages = { ja: "/TapScore/", en: "/TapScore/en/", jaHelp: "/TapScore/help.html", enHelp: "/TapScore/en/help.html" };
    const heads = {};
    for (const [k, path] of Object.entries(pages)) {
      const p = await context.newPage();
      const errs = [];
      p.on("pageerror", e => errs.push(e.message));
      const res = await p.goto(base + path);
      assert.equal(res.status(), 200, path);
      heads[k] = await p.evaluate(() => ({
        lang: document.documentElement.lang,
        canonical: (document.querySelector('link[rel="canonical"]') || {}).href || "",
        alt: [...document.querySelectorAll('link[rel="alternate"][hreflang]')].map(l => l.getAttribute("hreflang") + "=" + l.getAttribute("href")).sort(),
        og: (document.querySelector('meta[property="og:image"]') || {}).content || "",
        h3: [...document.querySelectorAll(".data h3")].map(h => h.textContent),
        text: document.body.innerText
      }));
      assert.deepEqual(errs, [], path + " でエラーが出ない");
      await p.close();
    }
    const pair = (ja, en) => [`en=${SITE}${en}`, `ja=${SITE}${ja}`, `x-default=${SITE}${ja}`];
    for (const k of ["ja", "en"]) assert.deepEqual(heads[k].alt, pair("/TapScore/", "/TapScore/en/"), k + " の hreflang");
    for (const k of ["jaHelp", "enHelp"]) assert.deepEqual(heads[k].alt, pair("/TapScore/help.html", "/TapScore/en/help.html"), k + " の hreflang");
    for (const [k, path] of Object.entries(pages)) assert.equal(heads[k].canonical, SITE + path, k + " の canonical");
    assert.deepEqual([heads.en.lang, heads.enHelp.lang, heads.ja.lang, heads.jaHelp.lang], ["en", "en", "ja", "ja"]);
    assert.equal(heads.en.og, SITE + "/TapScore/en/og.jpg");
    assert.equal(heads.enHelp.og, SITE + "/TapScore/en/og.jpg");
    assert.doesNotMatch(heads.enHelp.text.replace("日本語", ""), JP, "英語の使い方ページに日本語の字が出ない");
    // 「データの扱い」の見出しは DUGOUTTOOLS.md §6 の固定文
    assert.deepEqual(heads.enHelp.h3, ["Where it runs", "What is saved on this device", "When it connects to the internet"], "英語の使い方ページのデータの扱いの見出し（§6）");
    assert.deepEqual(heads.jaHelp.h3, ["どこで処理するか", "この端末に保存するもの", "外と通信するとき"], "日本語の使い方ページのデータの扱いの見出し（§6）");
    assert.match(heads.enHelp.text, /saved separately for each language/, "英語の使い方ページに、記録は言語ごとに分かれることを書く（決定10）");
    assert.match(heads.jaHelp.text, /記録は言語ごとに別に保存します/, "日本語の使い方ページにも書く（決定10）");

    // sw.js の FILES と、英語の共有画像
    const check = await context.newPage();
    await check.goto(base + "/TapScore/en/help.html");
    const sw = await check.evaluate(async () => {
      const t = await (await fetch("/TapScore/sw.js")).text();
      const files = JSON.parse(t.match(/const FILES=(\[[^\]]*\])/)[1].replace(/'/g, '"'));
      const status = [];
      for (const f of files) { const r = await fetch(new URL(f, location.origin + "/TapScore/").href); status.push(f + "=" + r.status); }
      const img = new Image(); img.src = "/TapScore/en/og.jpg"; await img.decode();
      return { files, status, og: [img.naturalWidth, img.naturalHeight] };
    });
    for (const f of ["./en/", "./en/index.html", "./en/help.html", "./en/og.jpg", "./data/en/engine.js", "./data/en/ui.js", "./langs.js"]) assert.ok(sw.files.includes(f), "sw.js の FILES に " + f);
    sw.status.forEach(s => assert.match(s, /=200$/, s));
    assert.deepEqual(sw.og, [1200, 630]);
    await check.close();
    await context.close();
  } finally {
    await browser.close();
    server.close();
  }
});

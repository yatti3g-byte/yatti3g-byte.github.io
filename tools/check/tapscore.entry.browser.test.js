// TapScore 英語版・スペイン語版の入口（/TapScore/en/・/TapScore/es/。TapScore/I18N.md 段階4e・5d）を確かめる。
// - 入口を開くと、その言語版として動く（言語・保存キーの接頭辞・速報の送り方）。言語の表から日本語に倒れた項目がなく、ホームと1分体験に日本語の字が出ない
// - 使い方ページへのリンクは同じ言語の使い方ページ。英語・スペイン語の使い方ページに日本語の字が出ない（日本語版へのリンクの「日本語」を除く）
// - 6つのページ（日本語・英語・スペイン語の入口と使い方ページ）の hreflang がそろっている。canonical は自分のURL
// - 使い方ページの「データの扱い」の見出しは DUGOUTTOOLS.md §6 の固定文。記録が言語ごとに分かれることを、3つの使い方ページに書く（決定10）
// - sw.js の FILES がすべて取れる（英語・スペイン語の入口・使い方ページ・共有画像・言語別データを含む）。共有画像は 1200×630
// - シリーズの一覧（shared/series.js）：英語・スペイン語のページでは、TapScore のリンクがその言語版を指し、「日本語だけ」の印が付かない
import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const JP = /[\u3040-\u30ff\u3400-\u9fff]/;
const SITE = "https://yatti3g-byte.github.io";
const LANGS = [
  { code: "en", html: "en", dir: "/TapScore/en/", tz: "America/New_York", only: /TapScore\s*\(Japanese only\)/, other: "/PitchCount/en/",
    h3: ["Where it runs", "What is saved on this device", "When it connects to the internet"], sep: /saved separately for each language/ },
  { code: "es", html: "es-419", dir: "/TapScore/es/", tz: "America/Mexico_City", only: /TapScore\s*\(solo en japonés\)/, other: "/BaseballDecode/es/",
    h3: ["Dónde se procesa", "Qué se guarda en este dispositivo", "Cuándo se conecta a internet"], sep: /se guardan por separado para cada idioma/ }
];

test("TapScore 英語版・スペイン語版の入口（/TapScore/en/・/TapScore/es/）", { timeout: 300000 }, async () => {
  const server = await startServer(ROOT);
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch();
  try {
    for (const L of LANGS) {
      const context = await browser.newContext({ timezoneId: L.tz, viewport: { width: 375, height: 844 }, serviceWorkers: "block" });

      // 入口
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", e => errors.push(e.message));
      await page.goto(base + L.dir);
      await page.waitForSelector("#main *");
      const info = await page.evaluate(async () => {
        const jp = /[\u3040-\u30ff\u3400-\u9fff]/, out = [];
        const grab = w => { const c = document.getElementById("main").cloneNode(true); c.querySelectorAll('.langs a[lang="ja"]').forEach(x => x.remove()); /* 言語の切りかえの「日本語」だけは除く */ const t = (c.textContent || "") + (document.getElementById("about") || {}).textContent; const m = t.match(new RegExp(".{0,20}" + jp.source + "+.{0,20}", "g")); if (m) out.push(w + "：" + m.slice(0, 3).join(" ／ ")); };
        grab("ホーム");
        const help = document.querySelector('a[href="help.html"]');
        acts.demo(); await new Promise(r => setTimeout(r, 50)); grab("1分体験");
        return { lang: UI_LANG, engine: ENGINE_LANG, prefix: STORE_PREFIX, share: SHARE_MODE, reader: READER_IMPORT, help: help ? help.href : "",
          title: document.title, htmlLang: document.documentElement.lang, out,
          uiMissing: window.TS_UI_MISSING_STRINGS.slice(), engineMissing: window.TS_ENGINE_MISSING.slice() };
      });
      assert.deepEqual([info.lang, info.engine, info.prefix, info.share, info.reader, info.htmlLang], [L.code, L.code, "tapscore-" + L.code + "-", "native", false, L.html], L.code);
      assert.doesNotMatch(info.title, JP);
      assert.deepEqual(info.out, [], L.code + "：ホームと1分体験に日本語の字が出ない");
      assert.deepEqual(info.uiMissing, [], L.code + "：画面の文言で日本語に倒れた項目がない");
      assert.deepEqual(info.engineMissing, [], L.code + "：試合の文の言葉で日本語に倒れた項目がない");
      assert.equal(info.help, base + L.dir + "help.html");
      const keys = await page.evaluate(() => Object.keys(localStorage));
      keys.filter(k => k.startsWith("tapscore")).forEach(k => assert.ok(k.startsWith("tapscore-" + L.code + "-"), k + " は tapscore-" + L.code + "- で始まる"));
      // シリーズの一覧
      await page.waitForSelector("#dt-series a", { state: "attached" });
      const series = await page.locator("#dt-series").textContent();
      assert.doesNotMatch(series, L.only);
      assert.deepEqual(errors, []);
      await page.close();

      // 同じ言語のほかのアプリのシリーズの一覧から、TapScore のその言語版へ
      const pc = await context.newPage();
      await pc.goto(base + L.other);
      await pc.waitForSelector("#dt-series a", { state: "attached" });
      const hrefs = await pc.$$eval("#dt-series a", as => as.map(a => a.getAttribute("href")));
      assert.ok(hrefs.some(h => h.endsWith(L.dir)), L.code + " のページのシリーズの一覧で、TapScore はその言語版を指す：" + hrefs.join(" "));
      await pc.close();
      await context.close();
    }

    // 使い方ページと hreflang
    const context = await browser.newContext({ viewport: { width: 375, height: 844 }, serviceWorkers: "block" });
    const pages = { ja: "/TapScore/", en: "/TapScore/en/", es: "/TapScore/es/", jaHelp: "/TapScore/help.html", enHelp: "/TapScore/en/help.html", esHelp: "/TapScore/es/help.html" };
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
    const set = (ja, en, es) => [`en=${SITE}${en}`, `es=${SITE}${es}`, `ja=${SITE}${ja}`, `x-default=${SITE}${ja}`];
    for (const k of ["ja", "en", "es"]) assert.deepEqual(heads[k].alt, set("/TapScore/", "/TapScore/en/", "/TapScore/es/"), k + " の hreflang");
    for (const k of ["jaHelp", "enHelp", "esHelp"]) assert.deepEqual(heads[k].alt, set("/TapScore/help.html", "/TapScore/en/help.html", "/TapScore/es/help.html"), k + " の hreflang");
    for (const [k, path] of Object.entries(pages)) assert.equal(heads[k].canonical, SITE + path, k + " の canonical");
    assert.deepEqual([heads.ja.lang, heads.jaHelp.lang, heads.en.lang, heads.enHelp.lang, heads.es.lang, heads.esHelp.lang], ["ja", "ja", "en", "en", "es-419", "es-419"]);
    for (const L of LANGS) {
      const k = L.code, h = heads[k + "Help"];
      assert.equal(heads[k].og, SITE + L.dir + "og.jpg");
      assert.equal(h.og, SITE + L.dir + "og.jpg");
      assert.doesNotMatch(h.text.replace("日本語", ""), JP, k + " の使い方ページに日本語の字が出ない");
      // 「データの扱い」の見出しは DUGOUTTOOLS.md §6 の固定文
      assert.deepEqual(h.h3, L.h3, k + " の使い方ページのデータの扱いの見出し（§6）");
      assert.match(h.text, L.sep, k + " の使い方ページに、記録は言語ごとに分かれることを書く（決定10）");
    }
    assert.deepEqual(heads.jaHelp.h3, ["どこで処理するか", "この端末に保存するもの", "外と通信するとき"], "日本語の使い方ページのデータの扱いの見出し（§6）");
    assert.match(heads.jaHelp.text, /記録は言語ごとに別に保存します/, "日本語の使い方ページにも書く（決定10）");
    // 言語ごとに分かれることを書いた行には、ほかの2つの言語版へのリンクがある
    for (const [k, want] of [["jaHelp", ["English", "Español"]], ["enHelp", ["日本語", "Español"]], ["esHelp", ["日本語", "English"]]]) {
      for (const w of want) assert.ok(heads[k].text.includes(w), k + " に " + w + " へのリンク");
    }

    // sw.js の FILES と、共有画像
    const check = await context.newPage();
    await check.goto(base + "/TapScore/es/help.html");
    const sw = await check.evaluate(async () => {
      const t = await (await fetch("/TapScore/sw.js")).text();
      const files = JSON.parse(t.match(/const FILES=(\[[^\]]*\])/)[1].replace(/'/g, '"'));
      const status = [];
      for (const f of files) { const r = await fetch(new URL(f, location.origin + "/TapScore/").href); status.push(f + "=" + r.status); }
      const og = [];
      for (const src of ["/TapScore/en/og.jpg", "/TapScore/es/og.jpg"]) { const img = new Image(); img.src = src; await img.decode(); og.push([img.naturalWidth, img.naturalHeight]); }
      return { files, status, og };
    });
    for (const c of ["en", "es"]) for (const f of [`./${c}/`, `./${c}/index.html`, `./${c}/help.html`, `./${c}/og.jpg`, `./data/${c}/engine.js`, `./data/${c}/ui.js`]) assert.ok(sw.files.includes(f), "sw.js の FILES に " + f);
    assert.ok(sw.files.includes("./langs.js"));
    sw.status.forEach(s => assert.match(s, /=200$/, s));
    assert.deepEqual(sw.og, [[1200, 630], [1200, 630]]);
    await check.close();
    await context.close();
  } finally {
    await browser.close();
    server.close();
  }
});

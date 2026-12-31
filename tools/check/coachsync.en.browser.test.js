// CoachSync の英語版の入口（/CoachSync/en/。I18N.md 段階4d）を確かめる。
// - 入口の本文が、日本語の入口（index.html）の文を英語の表（data/en/ui.js）で置きかえたものと同じ（日本語の入口を直したら、英語の入口も作り直す）
// - head：lang・canonical・hreflang（ja・en・x-default）・og・英語の表を読む順
// - 開いたとき、表にない文の記録が0件。その他のメニューに日本語版への切りかえ（日本語版には英語版への切りかえ）
// - 紙：見本6つ × 3方式のシートが、A4 でも Letter でも1枚（印刷の PDF のページ数）。縮める倍率は 0.55 以上（読める大きさ）
// - 印刷のボタン：倍率をはかり終わってから印刷する（日本語版は前と同じ、すぐ印刷）
// - 使い方ページのデータの扱いの3つの見出しが、DUGOUTTOOLS.md §6 の英語の固定文
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const pdfPages = buf => (buf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) || []).length;

test("CoachSync の英語版の入口", { timeout: 6 * 60 * 1000 }, async () => {
  const html = readFileSync(ROOT + "CoachSync/en/index.html", "utf8");
  const head = html.slice(0, html.indexOf("</head>"));
  assert.match(html, /^<!DOCTYPE html>\n<html lang="en">/);
  assert.match(head, /<link rel="canonical" href="https:\/\/yatti3g-byte\.github\.io\/CoachSync\/en\/">/);
  for (const [l, u] of [["ja", "/CoachSync/"], ["en", "/CoachSync/en/"], ["x-default", "/CoachSync/"]]) {
    assert.ok(head.includes(`<link rel="alternate" hreflang="${l}" href="https://yatti3g-byte.github.io${u}">`), "hreflang " + l);
  }
  assert.match(head, /og:image" content="https:\/\/yatti3g-byte\.github\.io\/CoachSync\/en\/og\.jpg"/);
  assert.match(head, /og:locale" content="en_US"/);
  assert.doesNotMatch(html, /[\u3040-\u30ff\u3400-\u9fff]/, "日本語の字がない");
  const order = ["/CoachSync/langs.js", "/CoachSync/data/en/text.js", "/CoachSync/data/en/ui.js", "/CoachSync/app.js"].map(s => html.indexOf(`<script src="${s}">`));
  assert.ok(order.every(i => i > 0) && order.every((x, i) => !i || order[i - 1] < x), "表を app.js より先に読む");
  // 使い方ページのデータの扱いの見出しは DUGOUTTOOLS.md §6 の英語の固定文
  const help = readFileSync(ROOT + "CoachSync/en/help.html", "utf8");
  assert.deepEqual([...help.slice(help.indexOf('id="data"')).matchAll(/<h3>([^<]*)<\/h3>/g)].slice(0, 3).map(m => m[1]),
    ["Where it runs", "What is saved on this device", "When it connects to the internet"]);
  const ja = readFileSync(ROOT + "CoachSync/index.html", "utf8");
  assert.ok(ja.includes('<link rel="alternate" hreflang="en" href="https://yatti3g-byte.github.io/CoachSync/en/">'), "日本語の入口の hreflang");

  const server = await startServer(ROOT);
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ viewport: { width: 375, height: 800 }, serviceWorkers: "block" });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.goto(base + "/CoachSync/en/");
    await page.waitForFunction(() => typeof applySample === "function");

    const r = await page.evaluate(async () => {
      // 日本語の入口の本文を、この版の表で置きかえて、英語の入口の本文と比べる
      const parse = async u => new DOMParser().parseFromString(await (await fetch(u)).text(), "text/html");
      const jaDoc = await parse("/CoachSync/index.html");
      applyStaticStrings(jaDoc);
      const enDoc = await parse("/CoachSync/en/index.html");
      const clean = d => {
        const w = d.createTreeWalker(d.body, NodeFilter.SHOW_COMMENT); const cs = []; while (w.nextNode()) cs.push(w.currentNode); cs.forEach(c => c.remove());
        d.body.querySelectorAll("script").forEach(x => x.remove());
        // 空白の違い（コメントを外した跡）は見ない。タグごとに1行にして比べる
        return d.body.innerHTML.replace(/\s+/g, " ").replace(/> </g, "><").replace(/></g, ">\n<");
      };
      return {
        same: clean(jaDoc) === clean(enDoc), a: clean(jaDoc), b: clean(enDoc),
        missing: [...window.CS_UI_MISSING_STRINGS, ...(window.CS_TEXT_MISSING || [])],
        langs: [...document.querySelectorAll("#menu-langs a")].map(a => [a.getAttribute("href"), a.getAttribute("hreflang"), a.textContent]),
        key: STORAGE_KEY
      };
    });
    if (!r.same) {
      const a = r.a.split("\n"), b = r.b.split("\n");
      const i = a.findIndex((x, k) => x !== b[k]);
      assert.fail(`英語の入口が、日本語の入口と表から作ったものとちがう（${i + 1}行目）\n作ったもの：${a[i]}\n英語の入口：${b[i]}`);
    }
    assert.deepEqual(r.missing, [], "表にない文がない");
    assert.deepEqual(r.langs, [["/CoachSync/", "ja", "日本語"]], "日本語版への切りかえ");
    assert.equal(r.key, "coachsync_en_saved_plans_v1");

    // 紙：A4 でも Letter でも1枚
    for (const id of ["standard", "lowgrade", "small", "rain", "defense", "batting"]) {
      for (const lay of ["rotation", "position", "level"]) {
        const zoom = await page.evaluate(async ([id, lay]) => {
          applySample(id, true); setLayout(lay); openBriefingModal(); await window.csSheetFitReady;
          return Number(getComputedStyle(document.documentElement).getPropertyValue("--cs-fit-zoom"));
        }, [id, lay]);
        assert.ok(zoom >= 0.55 && zoom <= 1, `${id}/${lay}：倍率 ${zoom}`);
        for (const format of ["A4", "Letter"]) {
          assert.equal(pdfPages(await page.pdf({ format, printBackground: true })), 1, `${id}/${lay}：${format} で1枚`);
        }
      }
    }
    // メンバー名を載せないときも、はかり直す
    const z2 = await page.evaluate(async () => {
      applySample("defense", true); setLayout("position"); openBriefingModal(); await window.csSheetFitReady;
      const a = getComputedStyle(document.documentElement).getPropertyValue("--cs-fit-zoom");
      toggleA4Members(true); await window.csSheetFitReady;
      const b = getComputedStyle(document.documentElement).getPropertyValue("--cs-fit-zoom");
      toggleA4Members(false);
      return [Number(a), Number(b)];
    });
    assert.ok(z2[1] >= z2[0], "メンバー名を外すと、同じか大きい倍率 " + z2);

    // 印刷のボタン：シートを開いた直後・メンバー名の表示を切りかえた直後に押しても、倍率をはかり終わってから印刷する
    const printed = await page.evaluate(async () => {
      const zoomNow = () => getComputedStyle(document.documentElement).getPropertyValue("--cs-fit-zoom");
      const calls = [];
      window.print = () => calls.push(zoomNow());
      const btn = () => document.querySelector('#briefing-modal button[onclick="window.print()"]');
      applySample("standard", true); setLayout("rotation"); openBriefingModal(); await window.csSheetFitReady;
      const before = zoomNow();
      // 開いた直後に押す（はかる前の倍率は、前のシートのもの）
      applySample("defense", true); setLayout("position"); openBriefingModal();
      btn().click();
      const disabled = btn().disabled;
      await window.csSheetFitReady; await new Promise(r => setTimeout(r, 0));
      const afterOpen = zoomNow();
      // メンバー名を外した直後に押す
      toggleA4Members(true);
      btn().click();
      await window.csSheetFitReady; await new Promise(r => setTimeout(r, 0));
      const afterToggle = zoomNow();
      toggleA4Members(false); await window.csSheetFitReady;
      return { before, afterOpen, afterToggle, calls, disabled };
    });
    assert.notEqual(printed.before, printed.afterOpen, "前のシートと倍率がちがう");
    assert.equal(printed.disabled, true, "はかっている間は、ボタンを押せない");
    assert.deepEqual(printed.calls, [printed.afterOpen, printed.afterToggle], "はかり終わってから、その倍率で印刷する");

    // 日本語版：英語版への切りかえ。紙は前と同じ A4（倍率をはからない）
    await page.goto(base + "/CoachSync/");
    await page.waitForFunction(() => typeof applySample === "function");
    const j = await page.evaluate(async () => {
      applySample("standard", true); openBriefingModal(); await window.csSheetFitReady;
      // 印刷のボタンは前と同じ、押したらすぐ印刷
      let n = 0; window.print = () => { n++; };
      document.querySelector('#briefing-modal button[onclick="window.print()"]').click();
      if (n !== 1) throw new Error("日本語版の印刷のボタンが、すぐ印刷しない");
      return { langs: [...document.querySelectorAll("#menu-langs a")].map(a => [a.getAttribute("href"), a.getAttribute("hreflang"), a.textContent]), zoom: document.documentElement.style.getPropertyValue("--cs-fit-zoom"), fit: document.documentElement.classList.contains("cs-paper-fit") };
    });
    assert.deepEqual(j, { langs: [["/CoachSync/en/", "en", "English"]], zoom: "", fit: false });
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
    server.close();
  }
});

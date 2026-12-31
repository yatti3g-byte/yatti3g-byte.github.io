// CoachSync のスペイン語のドリル図鑑・見本の文（CoachSync/data/es/text.js。I18N.md 段階5a）を確かめる。
// スペイン語版の入口はまだないので、日本語の入口の <html lang> を es にし、data/es/text.js を読みこんで開く。
// - 形：日本語の表（CS_TEXT.ja）と同じ key がそろい、欠けがない（CS_TEXT_MISSING が0件）。日本語の字がない
// - {x}・{label} などの差しこむ所が、日本語の文と同じ
// - 数（球数・本数・距離・秒・分など）：日本語の文の量の数が、英語の文にもある（訳で球数の上限などを落とさない）
// - 引用符は “ ” を使い、まっすぐな " ' を使わない（BaseballDecode/GLOSSARY.md）
// - 「高学年向け」の段階に、年齢の印（[9 años o más]）がある。ほかの段階にはない
// - 見本6つ：スペイン語の班分けメンバーの人数が読めて、名前を伏せると、メンバー名・コーチ名が AI相談の文に出ない
// - 名前を伏せるとき、ラテン文字の語の途中は伏せない（「Sam」で「same」を壊さない）。大文字・小文字は区別しない（「sam」「SAM」も伏せる）。日本語の名前（「山田くん」の「山田」）は伏せる
import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");

test("CoachSync のスペイン語のドリル図鑑と見本の文", { timeout: 3 * 60 * 1000 }, async () => {
  const server = await startServer(ROOT);
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ serviceWorkers: "block" });
    await context.addInitScript(() => { try { localStorage.clear(); } catch (e) { /* なし */ } });
    await context.route(/\/CoachSync\/(index\.html)?$/, async route => {
      const response = await route.fetch();
      const body = (await response.text()).replace('<html lang="ja"', '<html lang="es"')
        .replace('<script src="/CoachSync/langs.js"></script>', '<script src="/CoachSync/data/es/text.js"></script>\n  <script src="/CoachSync/langs.js"></script>');
      route.fulfill({ response, body });
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.goto(base + "/CoachSync/");
    await page.waitForFunction(() => typeof applySample === "function");

    const r = await page.evaluate(() => ({ ja: CS_TEXT.ja, en: window.CS_TEXT_ES, missing: window.CS_TEXT_MISSING || [], lib: DRILL_LIBRARY.map(d => d.name) }));
    assert.deepEqual(r.missing, [], "スペイン語の表に欠けがない");

    // 形と文を1つずつ比べる
    const pairs = [];
    const walk = (ja, en, path) => {
      if (typeof ja === "string") { assert.equal(typeof en, "string", path + " は文"); pairs.push([path, ja, en]); return; }
      assert.ok(en && typeof en === "object", path + " がある");
      assert.deepEqual(Object.keys(en).sort(), Object.keys(ja).sort(), path + " の key が日本語の表と同じ");
      for (const k of Object.keys(ja)) walk(ja[k], en[k], path + "." + k);
    };
    walk(r.ja, r.en, "CS_TEXT_ES");
    assert.ok(pairs.length > 350, "文の数：" + pairs.length);
    const JP = /[\u3000-\u30ff\u3400-\u9fff\uff00-\uffef]/;
    const holes = t => (t.match(/\{\w+\}/g) || []).sort();
    const nums = t => (t.match(/\d+(?:\.\d+)?/g) || []);
    // 日本語の文で、量を表す数（球・本・秒・分・m・歩・回・往復・名。「1人」「1球ずつ」のような1は除く）
    const qty = t => [...t.matchAll(/(\d+(?:\.\d+)?)\s*(?:球|本|秒|分|m|歩|回|往復|名)/g)].map(m => m[1]).filter(n => n !== "1");
    for (const [path, ja, en] of pairs) {
      assert.ok(en.trim(), path + " が空でない");
      assert.doesNotMatch(en, JP, path + " に日本語の字がない");
      assert.deepEqual(holes(en), holes(ja), path + " の差しこむ所が同じ");
      const enNums = new Set(nums(en));
      for (const n of new Set(qty(ja))) assert.ok(enNums.has(n), `${path} に数 ${n} がある（${en}）`);
      assert.equal(/【高学年向け】/.test(ja), /^\[9 años o más\] /.test(en), path + " の年齢の印");
      assert.doesNotMatch(en, /["']/, path + " にまっすぐな引用符がない");
    }
    // ドリル図鑑の名前はスペイン語の表から
    const enNames = Object.values(r.en.drills).map(d => d.name);
    assert.equal(r.lib.length, enNames.length);
    for (const n of r.lib) assert.ok(enNames.includes(n), n + " はスペイン語の表の名前");

    // 見本：班分けメンバーの人数と、名前を伏せたときの AI相談の文
    const samples = await page.evaluate(async () => {
      const wait = () => new Promise(res => setTimeout(res, 40));
      const out = {};
      for (const id of Object.keys(window.CS_TEXT_ES.samples)) {
        applySample(id, true); await wait();
        const names = personNames();
        openAiModal(); await wait();
        document.getElementById("ai-mask").checked = true; refreshAiText();
        const masked = document.getElementById("ai-text").value;
        document.getElementById("ai-mask").checked = false; refreshAiText();
        const plain = document.getElementById("ai-text").value;
        closeAiModal();
        out[id] = { counts: memberCounts(appState.groupMembers), names, masked, plain };
      }
      out.word = [maskName("Sam is the same as Sam.", "Sam", "(N)"), maskName("Coach Lee and Leela", "Lee", "(C)"),
        maskName("山田くんとJosé、Joséphine", "山田", "(N)"), maskName("José y Joséphine", "José", "(N)"),
        maskName("Sam, sam and SAM are the same", "Sam", "(N)")];
      return out;
    });
    for (const [id, s] of Object.entries(samples)) {
      if (id === "word") continue;
      assert.ok(s.counts.length >= 2, id + "：班が読める " + JSON.stringify(s.counts));
      assert.ok(s.counts.every(c => !JP.test(c) || /\d/.test(c)), id + "：人数が読める " + JSON.stringify(s.counts));
      assert.ok(s.names.members.length >= 8, id + "：メンバーの名前が読める " + JSON.stringify(s.names.members));
      for (const n of [...s.names.members, ...s.names.coaches, ...s.names.coaches.map(c => c.replace(/^Coach\s+/, ""))]) {
        const re = new RegExp("(?<![\\p{L}\\p{N}])" + n + "(?![\\p{L}\\p{N}])", "u");
        assert.match(s.plain, re, `${id}：伏せないときは ${n} が出る`);
        assert.doesNotMatch(s.masked, re, `${id}：伏せると ${n} が出ない`);
      }
      // 見出し（Grupo A など）は残る
      assert.match(s.masked, /Grupo A|Grupo batería/, id + "：班の見出しは残る");
    }
    // 日本語の名前は、前後が日本語の字でも伏せる。アクセントのある字（é）も語の一部として見る
    assert.deepEqual(samples.word, ["(N) is the same as (N).", "Coach (C) and Leela", "(N)くんとJosé、Joséphine", "(N) y Joséphine",
      "(N), (N) and (N) are the same"]);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
    server.close();
  }
});

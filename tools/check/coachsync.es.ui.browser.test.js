// CoachSync のスペイン語の画面の文（CoachSync/data/es/ui.js。I18N.md 段階5b）を確かめる。
// スペイン語版の入口はまだないので、日本語の入口の <html lang> を es にし、data/es/text.js と ui.js を読みこんで開く。
// - 表：日本語の表（UI_STRINGS.ja）と key が同じ（足りない・余分がない）。{name} が同じ。日本語の字がない
// - 画面を一通り動かして（見本6つ × 3方式・シート・共有の文・AI相談の文・保存・読みこみの確認・BaseballDecode から届いたドリル）、
//   画面の文・属性（placeholder・aria-label など）・知らせ・確認の画面・共有の文・AI相談の文に、日本語の字・{name}・undefined が出ない
// - 表にない文を使った記録（CS_UI_MISSING_STRINGS・CS_TEXT_MISSING）が0件
// - 肩・ひじの文（DUGOUTTOOLS.md §7 のスペイン語の形）が、AI相談の画面と質問文にある
// - 共有の文の最後の行が「(Registrado con CoachSync · DugoutTools)」
// - AI相談の質問文に、スペイン語で答える指示がある（I18N.md）
// - 表の文に、まっすぐな引用符がない（BaseballDecode/GLOSSARY.md。HTML の class の " は除く）
import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const JP = /[\u3000-\u303f\u3040-\u30ff\u3400-\u9fff\uff00-\uffef]/;
const ARM = "Los jugadores con dolor o molestias en el hombro o el codo no deben consultar a la IA ni lanzar.";
const FOOT = "(Registrado con CoachSync · DugoutTools)";

test("CoachSync のスペイン語の画面の文", { timeout: 5 * 60 * 1000 }, async () => {
  const server = await startServer(ROOT);
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ viewport: { width: 375, height: 844 }, serviceWorkers: "block", timezoneId: "America/New_York" });
    await context.addInitScript(() => {
      if (!sessionStorage.getItem("cs-test-init")) { sessionStorage.setItem("cs-test-init", "1"); localStorage.clear(); }
      window.__shared = [];
      Object.defineProperty(navigator, "share", { configurable: true, value: data => { window.__shared.push(data); return Promise.resolve(); } });
    });
    await context.route(/\/CoachSync\/(index\.html)?(#.*)?$/, async route => {
      const response = await route.fetch();
      const body = (await response.text()).replace('<html lang="ja"', '<html lang="es"')
        .replace('<script src="/CoachSync/langs.js"></script>', '<script src="/CoachSync/data/es/text.js"></script>\n  <script src="/CoachSync/data/es/ui.js"></script>\n  <script src="/CoachSync/langs.js"></script>');
      route.fulfill({ response, body });
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    const items = [
      { id: "bat-001", name: "Se te abre el cuerpo", cat: "Bateo", goal: "Mantén el lado de adelante cerrado", fit: "all", arm: 1 },
      { id: "pit-003", name: "El peso se te queda atrás", cat: "Pitcheo", goal: "Termina sobre la pierna de adelante", fit: "battery", arm: 2 }
    ];
    await page.goto(base + "/CoachSync/#bd=" + encodeURIComponent(JSON.stringify({ v: 1, items })));
    await page.waitForFunction(() => typeof applySample === "function");

    // 表
    const t = await page.evaluate(() => ({ ja: UI_STRINGS.ja, en: window.CS_UI_ES }));
    assert.deepEqual(Object.keys(t.en).sort(), Object.keys(t.ja).sort(), "key が日本語の表と同じ");
    const holes = s => (s.match(/\{\w+\}/g) || []).sort();
    for (const k of Object.keys(t.ja)) {
      assert.equal(typeof t.en[k], "string", k);
      assert.doesNotMatch(t.en[k], JP, k + " に日本語の字がない");
      assert.deepEqual(holes(t.en[k]), holes(t.ja[k]), k + " の {name} が同じ");
      assert.doesNotMatch(t.en[k].replace(/class="[^"]*"/g, ""), /["']/, k + " にまっすぐな引用符がない");
    }
    assert.ok(t.en["ai-modal.3"].includes(ARM) && t.en["AI_ARM_NOTE.1"] === ARM, "肩・ひじの文（§7）");

    // 画面を一通り動かして、出た文を集める
    const out = await page.evaluate(async ({ ARM }) => {
      const wait = (ms = 40) => new Promise(r => setTimeout(r, ms));
      const seen = [];
      const toasts = [];
      const orig = window.showToast;
      window.showToast = (m, e) => { toasts.push(m); return orig(m, e); };
      const attrs = root => [...root.querySelectorAll("[placeholder],[aria-label],[title],[alt],optgroup[label]")]
        .map(el => ["placeholder", "aria-label", "title", "alt", "label"].map(a => el.getAttribute(a)).filter(Boolean).join(" | ")).join("\n");
      const grab = (tag, root = document.body) => seen.push([tag, root.innerText + "\n" + attrs(root) + "\n" + [...root.querySelectorAll("input,textarea")].map(x => x.value).join("\n")]);
      const conf = tag => { const m = document.getElementById("confirm-modal"); if (!m.classList.contains("hidden")) { grab(tag, m); closeConfirm(false); } };

      // BaseballDecode から届いたドリル（開いた直後）
      grab("bd-modal", document.getElementById("bd-modal"));
      addBdDrills(); await wait();
      grab("after-bd");

      const shares = [], ais = [];
      for (const id of window.CS_TEXT_ES.samples ? Object.keys(window.CS_TEXT_ES.samples) : []) {
        for (const lay of ["rotation", "position", "level"]) {
          applySample(id, true); await wait();
          setLayout(lay); await wait();
          const tag = id + "/" + lay;
          // 詳しい所を開く
          document.querySelectorAll("details").forEach(d => { d.open = true; });
          grab(tag);
          openBriefingModal(); await wait();
          grab(tag + "/sheet", document.getElementById("briefing-modal"));
          closeBriefingModal();
          window.__shared.length = 0;
          copyLineText(); await wait();
          shares.push([tag, (window.__shared[0] || {}).text || ""]);
          openAiModal(); await wait();
          document.getElementById("ai-grade").value = document.getElementById("ai-grade").options[2].value;
          for (const mask of [true, false]) { document.getElementById("ai-mask").checked = mask; refreshAiText(); ais.push([tag + (mask ? "/mask" : ""), document.getElementById("ai-text").value]); }
          grab(tag + "/ai", document.getElementById("ai-modal"));
          closeAiModal();
        }
      }
      // 組の操作
      applySample("defense", true); await wait();
      addGroupDrill(0); await wait(); moveGroupDrill(0, 0, 1); await wait(); removeGroupDrill(0, 0); await wait();
      changeGroupCount(); setThemePreset("speed"); setRating("good"); await wait();
      applySample("standard", true); await wait();
      changeStationStep(0, 2); changeStationDrill(0, "rundown"); await wait();
      // 保存・一覧・読みこみの確認・見本の確認
      saveCurrentPlan(); await wait();
      openSavedPlansModal(); await wait();
      grab("saved", document.getElementById("saved-modal"));
      closeSavedPlansModal();
      document.getElementById("overall-theme").value = "Changed"; document.getElementById("overall-theme").dispatchEvent(new Event("input", { bubbles: true })); await wait();
      restoreSavedPlan(0); await wait(); conf("confirm-restore");
      chooseSample("rain"); await wait(); conf("confirm-sample");
      openSampleModal(); grab("sample-modal", document.getElementById("sample-modal")); closeSampleModal();
      await sendAiQuestion(); await wait();
      grab("final");
      return { seen, toasts, shares, ais, missingUi: window.CS_UI_MISSING_STRINGS, missingText: window.CS_TEXT_MISSING || [] };
    }, { ARM });

    assert.deepEqual(out.missingUi, [], "画面の文の表に欠けがない");
    assert.deepEqual(out.missingText, [], "ドリル図鑑・見本の表に欠けがない");
    const bad = /\{\w+\}|undefined|NaN/;
    const check = (tag, s) => {
      const jp = s.split("\n").filter(l => JP.test(l));
      assert.deepEqual(jp, [], tag + "：日本語の字が出ない");
      assert.doesNotMatch(s, bad, tag + "：{name}・undefined が出ない");
    };
    for (const [tag, s] of out.seen) check(tag, s);
    out.toasts.forEach((s, i) => check("toast " + i, s));
    assert.ok(out.toasts.length >= 10, "知らせの数：" + out.toasts.length);
    assert.equal(out.shares.length, 18);
    for (const [tag, s] of out.shares) {
      check(tag + "/share", s);
      assert.equal(s.trim().split("\n").pop(), FOOT, tag + "：共有の文の最後の行");
    }
    for (const [tag, s] of out.ais) {
      check(tag, s);
      assert.ok(s.includes("dolor o molestias en el hombro o el codo"), tag + "：肩・ひじの文");
      assert.match(s, /Edades: 9 a 12 años/, tag + "：年齢");
      assert.match(s, /Responde en español/, tag + "：答える言葉の指示");
    }
    // 組の名前は日本語版の12字で切らない（「Grupo jardines」は14字）
    assert.match(out.ais.find(([tag]) => tag === "defense/position")[1], /\[Grupo jardines\] Coach:/);
    // 配置図の丸の中は、コーチの呼び名を外した名前（「Coach García」→「García」）
    assert.match(out.seen.find(([tag]) => tag === "standard/rotation")[1], /\nGarcía\n[\s\S]*\nRodríguez\n/);
    // 引用符の中に、また引用符を入れない（“…“1-2”…”にしない）
    for (const [tag, s] of [...out.seen, ...out.shares, ...out.ais]) assert.doesNotMatch(s, /“[^”\n]*“/, tag + "：引用符が重なっている");
    const sheet = out.seen.find(([tag]) => tag === "standard/rotation/sheet")[1];
    assert.match(sheet, /Hecho con CoachSync · DugoutTools/);
    assert.match(out.seen.find(([tag]) => tag === "standard/rotation/ai")[1], new RegExp(ARM.replace(/[.]/g, "\\.")));
    assert.ok(out.seen.some(([tag]) => tag === "confirm-restore") && out.seen.some(([tag]) => tag === "confirm-sample"), "確認の画面を見た");
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
    server.close();
  }
});

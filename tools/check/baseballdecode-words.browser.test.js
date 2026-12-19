// BaseballDecode の用語データの自動点検と、語を直接開くURL・カード共有の確認。
// - WORDS_DATA の必須項目・id の重なり・relatedIds・痛みへの案内・規則語の出典
// - すべての語の詳細が開くこと、図がある語は図の中身があり、図がない語は図の欄が出ないこと、投手の安全の文
// - #<id> で開くこと、知らない id でエラーにならないこと
// - 「このカードを送る」の文・URL・呼び出し順（コピーが共有より先）
import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const SAFETY_TEXT = "肩やひじに痛み・違和感がある選手は、フォームの練習をせず、投げるのをやめて医療機関で診てもらってください。";
const RULE_WORDS = ["ボーク", "インフィールドフライ", "タイムプレー", "規則"];

async function openPage(browser, origin, options = {}) {
  const context = await browser.newContext({
    viewport: { width: 375, height: 812 },
    reducedMotion: "reduce",
    timezoneId: "Asia/Tokyo",
    colorScheme: options.colorScheme || "light"
  });
  const errors = [];
  context.on("page", (page) => page.on("pageerror", (e) => errors.push(e.message)));
  await context.route("**/*", async (route) => {
    const url = route.request().url();
    if (options.sharePartAbsent && url.endsWith("/shared/share.v1.js")) {
      // 部品が読み込めない状態（予備処理で動くこと）
      return route.fulfill({ status: 200, contentType: "text/javascript", body: "" });
    }
    if (url.startsWith(origin) || url.startsWith("data:") || url.startsWith("blob:")) return route.continue();
    return route.abort();
  });
  const page = await context.newPage();
  if (options.mockShare) {
    await page.addInitScript(() => {
      window.__calls = { order: [], copied: [], shared: [] };
      window.__copyOk = true;
      window.__shareMode = "shared";
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: {
          writeText(text) {
            window.__calls.order.push("clipboard");
            window.__calls.copied.push(text);
            return window.__copyOk
              ? Promise.resolve()
              : Promise.reject(new Error("denied"));
          }
        }
      });
      document.execCommand = function () {
        window.__calls.order.push("execCommand");
        return window.__copyOk;
      };
      Object.defineProperty(navigator, "share", {
        configurable: true,
        value(data) {
          window.__calls.order.push("share");
          window.__calls.shared.push(data);
          if (window.__shareMode === "cancelled") {
            const e = new Error("cancelled");
            e.name = "AbortError";
            return Promise.reject(e);
          }
          if (window.__shareMode === "failed") return Promise.reject(new Error("failed"));
          return Promise.resolve();
        }
      });
    });
  }
  return { context, page, errors };
}

test("BaseballDecode words data is complete and consistent", async function () {
  const server = await startServer(ROOT);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  try {
    const { context, page, errors } = await openPage(browser, origin);
    try {
      await page.goto(origin + "/BaseballDecode/");
      await page.waitForTimeout(300);
      assert.deepEqual(errors, []);

      const words = await page.evaluate(() => WORDS_DATA.map((w) => ({
        id: w.id, added: w.added, layer: w.layer, category: w.category, roles: w.roles,
        title: w.title, symptoms: w.symptoms, translation: w.translation,
        drill: w.drill, relatedIds: w.relatedIds, source: w.source || null,
        body: JSON.stringify(w)
      })));
      assert.ok(words.length > 0, "WORDS_DATA が空です");

      // a. 必須項目と id の重なり
      const ids = new Set();
      for (const w of words) {
        assert.ok(typeof w.id === "string" && w.id, "id がありません: " + JSON.stringify(w.title));
        assert.ok(!ids.has(w.id), "id が重なっています: " + w.id);
        ids.add(w.id);
        // 足した日（added）は全語にあり、YYYY-MM-DD の形で実在する日付であること
        // （一覧の「新しい順」と「新」の印に使う）
        assert.ok(typeof w.added === "string" && /^\d{4}-\d{2}-\d{2}$/.test(w.added),
          w.id + "：added が YYYY-MM-DD の形でありません: " + w.added);
        const [addedYear, addedMonth, addedDay] = w.added.split("-").map(Number);
        const addedDate = new Date(Date.UTC(addedYear, addedMonth - 1, addedDay));
        assert.ok(addedDate.getUTCFullYear() === addedYear
          && addedDate.getUTCMonth() === addedMonth - 1
          && addedDate.getUTCDate() === addedDay,
          w.id + "：added が実在する日付でありません: " + w.added);
        assert.ok(["L1", "L2", "L3"].includes(w.layer), w.id + "：layer が L1/L2/L3 でありません");
        assert.ok(typeof w.category === "string" && w.category, w.id + "：category がありません");
        assert.ok(Array.isArray(w.roles) && w.roles.length > 0, w.id + "：roles がありません");
        assert.ok(typeof w.title === "string" && w.title, w.id + "：title がありません");
        assert.ok(Array.isArray(w.symptoms) && w.symptoms.length > 0, w.id + "：symptoms がありません");
        assert.ok(typeof w.translation === "string" && w.translation, w.id + "：translation がありません");
        // 詳細のいちばん上（ひとことで）には、ほかの語への案内や言いわけを書かない（note に書く）
        assert.ok(!/見てください|別の話|に絞ります|も参考/.test(w.translation),
          w.id + "：translation にほかの語への案内があります（note に移してください）");
        assert.ok(w.drill && typeof w.drill.name === "string" && w.drill.name, w.id + "：drill.name がありません");
        assert.ok(Array.isArray(w.drill.steps) && w.drill.steps.length > 0, w.id + "：drill.steps がありません");
        assert.ok(typeof w.drill.reps === "string" && w.drill.reps, w.id + "：drill.reps がありません");
        assert.ok(typeof w.drill.goal === "string" && w.drill.goal, w.id + "：drill.goal がありません");
        // e. 痛みから練習に案内しない
        for (const s of w.symptoms) {
          assert.ok(!s.includes("痛い") && !s.includes("痛み"),
            w.id + "：symptoms に痛みへの案内があります: " + s);
        }
      }

      // b. relatedIds がすべて実在する
      for (const w of words) {
        for (const relId of w.relatedIds || []) {
          assert.ok(ids.has(relId), w.id + "：relatedIds の " + relId + " が実在しません");
        }
      }

      // f. 規則にかかわる語には出典と確認日がある（allow.json の例外を除く）
      const allow = JSON.parse(fs.readFileSync(new URL("./allow.json", import.meta.url), "utf8"));
      const sourceAllow = allow.baseballdecodeSourceAllow || [];
      const allowIds = new Set();
      for (const entry of sourceAllow) {
        assert.ok(entry.id && entry.reason, "allow.json の出典例外に id と理由が必要です");
        assert.ok(!allowIds.has(entry.id), "allow.json の出典例外が重なっています: " + entry.id);
        allowIds.add(entry.id);
      }
      // 「不規則」の「規則」は規則の話ではないので除いてから判定する
      const ruleWords = words.filter((w) =>
        RULE_WORDS.some((k) => w.body.split("不規則").join("").includes(k)));
      const ruleIds = new Set(ruleWords.map((w) => w.id));
      for (const id of allowIds) {
        assert.ok(ruleIds.has(id),
          "allow.json の " + id + " は規則にかかわる語ではないため、例外から消してください");
      }
      for (const w of ruleWords) {
        if (allowIds.has(w.id)) continue;
        assert.ok(typeof w.source === "string" && w.source.includes("確認日"),
          w.id + "：規則にかかわる語に出典（確認日つき）がありません。" +
          "出典を自分で作らず、tools/check/allow.json に理由つきで書いてください");
      }
      assert.deepEqual(errors, []);
    } finally {
      await context.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
});

test("BaseballDecode every word detail opens with a diagram or no diagram section, and safety note", async function () {
  const server = await startServer(ROOT);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  try {
    const { context, page, errors } = await openPage(browser, origin);
    try {
      await page.goto(origin + "/BaseballDecode/");
      await page.waitForTimeout(300);

      // c. すべての語の詳細がエラーなく開く。diagramType がある語は図の中に
      //    線・図形・文字があり、描けない種類なら失敗（書きまちがいを見つける）。
      //    diagramType がない語は図の欄が出ない
      // d. category が「投手」で layer が L2 でない語は安全の文が見えている
      const results = await page.evaluate((safetyText) => WORDS_DATA.map((w) => {
        openDetailModal(w.id);
        const modal = document.getElementById("detail-modal");
        const section = document.getElementById("modal-diagram-section");
        const diagram = document.getElementById("modal-diagram");
        const svg = diagram.querySelector("svg");
        const safety = document.getElementById("modal-safety");
        return {
          id: w.id, category: w.category, layer: w.layer,
          diagramType: w.diagramType || null,
          drawable: Array.isArray(window.BD_DIAGRAM_TYPES)
            && window.BD_DIAGRAM_TYPES.includes(w.diagramType),
          open: !modal.classList.contains("hidden"),
          title: document.getElementById("modal-title").textContent,
          expectedTitle: "「" + w.title + "」",
          sectionVisible: !section.classList.contains("hidden")
            && section.getBoundingClientRect().height > 0,
          shapes: svg ? svg.querySelectorAll("line,path,circle,rect,ellipse,polygon,text").length : 0,
          safetyVisible: !safety.classList.contains("hidden")
            && safety.textContent.includes(safetyText)
            && safety.getBoundingClientRect().height > 0,
          hash: location.hash
        };
      }), SAFETY_TEXT);
      for (const r of results) {
        assert.ok(r.open, r.id + "：詳細が開きません");
        assert.equal(r.title, r.expectedTitle, r.id + "：詳細の題名が違います");
        if (r.diagramType) {
          assert.ok(r.drawable,
            r.id + "：diagramType「" + r.diagramType + "」は描けない種類です（書きまちがい）");
          assert.ok(r.sectionVisible, r.id + "：図の欄が出ていません");
          assert.ok(r.shapes > 0, r.id + "：図の欄が空です");
        } else {
          assert.ok(!r.sectionVisible, r.id + "：図がないのに図の欄が出ています");
        }
        assert.equal(r.hash, "#" + r.id, r.id + "：URL が #<id> になっていません");
        if (r.category === "pit" && r.layer !== "L2") {
          assert.ok(r.safetyVisible, r.id + "：痛みのときの安全の文が見えていません");
        }
      }

      // diagramType を外した語を作ると、図の欄が出ず本文は出る
      const noDiagram = await page.evaluate(() => {
        const w = WORDS_DATA[0];
        const savedType = w.diagramType;
        const savedCaption = w.diagramCaption;
        delete w.diagramType;
        delete w.diagramCaption;
        try {
          openDetailModal(w.id);
          const section = document.getElementById("modal-diagram-section");
          return {
            sectionVisible: !section.classList.contains("hidden")
              && section.getBoundingClientRect().height > 0,
            translation: document.getElementById("modal-translation").textContent,
            expectedTranslation: w.translation,
            drillName: document.getElementById("modal-drill-name").textContent,
            expectedDrillName: w.drill.name
          };
        } finally {
          w.diagramType = savedType;
          w.diagramCaption = savedCaption;
        }
      });
      assert.ok(!noDiagram.sectionVisible, "diagramType がない語で図の欄が出ています");
      assert.equal(noDiagram.translation, noDiagram.expectedTranslation,
        "diagramType がない語で本文が出ていません");
      assert.equal(noDiagram.drillName, noDiagram.expectedDrillName,
        "diagramType がない語でドリルが出ていません");
      await page.evaluate(() => closeDetailModal());
      // 閉じる操作は積んだ履歴の分だけ戻るため、# が消えるまで待つ
      await page.waitForFunction(() => location.hash === ""
        && document.getElementById("detail-modal").classList.contains("hidden"));
      assert.equal(await page.evaluate(() => location.hash), "", "閉じたら # が消えていません");

      // d. 悩み・場面の画面にも安全の文がある
      await page.locator("#tab-symptom").click();
      await page.waitForTimeout(100);
      const symptomSafety = page.locator("#panel-symptom .bd-safety");
      assert.ok(await symptomSafety.isVisible(), "悩み・場面の画面に安全の文が見えていません");
      assert.ok((await symptomSafety.innerText()).includes(SAFETY_TEXT),
        "悩み・場面の画面の安全の文が違います");
      assert.deepEqual(errors, []);
    } finally {
      await context.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
});

test("BaseballDecode opens a word directly from the URL hash", async function () {
  const server = await startServer(ROOT);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  try {
    const { context, page, errors } = await openPage(browser, origin);
    try {
      // #<id> で開くと、その語の詳細が開く
      await page.goto(origin + "/BaseballDecode/#bat-001");
      await page.waitForTimeout(300);
      assert.ok(await page.locator("#detail-modal").isVisible(), "#bat-001 で詳細が開きません");
      assert.equal(await page.locator("#modal-title").innerText(), "「体がひらく」");
      assert.equal(await page.evaluate(() => location.hash), "#bat-001");

      // 閉じたら # を消す
      await page.locator("#detail-close-btn").click();
      await page.waitForTimeout(100);
      assert.ok(!(await page.locator("#detail-modal").isVisible()), "閉じるボタンで閉じていません");
      assert.equal(await page.evaluate(() => location.hash), "", "閉じたら # が消えていません");

      // カードを開いたら URL が #<id> になる
      await page.locator('#cards-container article').first().click();
      await page.waitForTimeout(100);
      assert.ok(await page.locator("#detail-modal").isVisible(), "カードで詳細が開きません");
      assert.match(await page.evaluate(() => location.hash), /^#[a-z]+-\d+$/,
        "カードを開いても URL が #<id> になっていません");
      await page.keyboard.press("Escape");
      await page.waitForFunction(() => location.hash === ""
        && document.getElementById("detail-modal").classList.contains("hidden"));
      assert.equal(await page.evaluate(() => location.hash), "", "Esc で閉じたら # が消えていません");

      // 開いたまま hashchange でも開く・閉じる
      await page.evaluate(() => { location.hash = "pit-007"; });
      await page.waitForTimeout(200);
      assert.ok(await page.locator("#detail-modal").isVisible(), "hashchange で詳細が開きません");
      assert.equal(await page.locator("#modal-id-badge").innerText(), "#PIT-007");
      await page.evaluate(() => { location.hash = ""; });
      await page.waitForTimeout(200);
      assert.ok(!(await page.locator("#detail-modal").isVisible()),
        "# が消えても詳細が閉じていません");

      // 知らない id ではエラーにならず一覧を出す
      await page.goto(origin + "/BaseballDecode/#unknown-999");
      await page.waitForTimeout(300);
      assert.ok(!(await page.locator("#detail-modal").isVisible()),
        "知らない id で詳細が開いています");
      assert.ok(await page.locator("#cards-container article").first().isVisible(),
        "知らない id で一覧が出ていません");
      assert.deepEqual(errors, []);
    } finally {
      await context.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
});

async function shareScenario(browser, origin, scene) {
  const { context, page, errors } = await openPage(browser, origin, {
    mockShare: true,
    sharePartAbsent: scene.partAbsent
  });
  try {
    await page.goto(origin + "/BaseballDecode/#bat-001");
    await page.waitForTimeout(300);
    assert.ok(await page.locator("#detail-modal").isVisible(), scene.name + "：詳細が開きません");
    const button = page.locator("#modal-share-btn");
    assert.equal(await button.innerText(), "このカードを送る", scene.name + "：ボタンの文が違います");
    const box = await button.boundingBox();
    assert.ok(box && box.height >= 44, scene.name + "：ボタンの高さが44px未満です");

    await page.evaluate((s) => {
      window.__copyOk = s.copyOk;
      window.__shareMode = s.shareMode;
      if (s.shareMode === "unsupported") {
        Object.defineProperty(navigator, "share", { configurable: true, value: undefined });
      }
    }, scene);
    await button.scrollIntoViewIfNeeded();
    await button.click();
    await page.waitForTimeout(300);

    const url = "https://yatti3g-byte.github.io/BaseballDecode/#bat-001";
    const headline = "BaseballDecode：「体がひらく」の意味と練習";
    const text = headline + "\n" + url;
    const calls = await page.evaluate(() => window.__calls);
    assert.deepEqual(calls.copied, [text], scene.name + "：コピーした文が違います");
    assert.ok(calls.copied[0].includes(url),
      scene.name + "：コピーした文に URL が含まれていません");
    if (scene.shareMode === "unsupported") {
      assert.deepEqual(calls.shared, [], scene.name + "：共有がないのに share が呼ばれています");
    } else {
      assert.deepEqual(calls.shared, [{ title: "BaseballDecode", text: headline, url }],
        scene.name + "：共有に渡した中身が違います");
      assert.ok(!calls.shared[0].text.includes(url),
        scene.name + "：共有に渡した text に URL が含まれています");
      assert.ok(calls.order.indexOf("clipboard") !== -1
        && calls.order.indexOf("clipboard") < calls.order.indexOf("share"),
        scene.name + "：コピーが共有より先に呼ばれていません: " + calls.order.join(","));
    }

    const note = page.locator("#modal-share-note");
    if (scene.expectMessage === null) {
      assert.ok(!(await note.isVisible()), scene.name + "：知らせが出ています");
    } else {
      assert.ok(await note.isVisible(), scene.name + "：知らせが見えていません");
      assert.equal(await page.locator("#modal-share-msg").innerText(), scene.expectMessage,
        scene.name + "：知らせの文が違います");
      const urlBox = page.locator("#modal-share-url");
      if (scene.expectUrl) {
        assert.ok(await urlBox.isVisible(), scene.name + "：URL が文字で出ていません");
        assert.equal(await urlBox.inputValue(), url, scene.name + "：出ている URL が違います");
      } else {
        assert.ok(!(await urlBox.isVisible()), scene.name + "：URL が出ています");
      }
    }
    assert.deepEqual(errors, [], scene.name + "でエラーがあります");
  } finally {
    await context.close();
  }
}

test("BaseballDecode share button copies first, then shares the card link", async function () {
  const server = await startServer(ROOT);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  try {
    const scenes = [
      { name: "共有できた", shareMode: "shared", copyOk: true, expectMessage: null },
      { name: "閉じた", shareMode: "cancelled", copyOk: true, expectMessage: null },
      { name: "共有なし・コピーできた", shareMode: "unsupported", copyOk: true,
        expectMessage: "リンクをコピーしました" },
      { name: "共有なし・コピー失敗", shareMode: "unsupported", copyOk: false,
        expectMessage: "リンクをコピーできませんでした。URLを長押ししてコピーしてください",
        expectUrl: true },
      { name: "共有失敗・コピーできた", shareMode: "failed", copyOk: true,
        expectMessage: "リンクをコピーしました" },
      { name: "部品なし・共有できた", shareMode: "shared", copyOk: true,
        partAbsent: true, expectMessage: null },
      { name: "部品なし・共有なし・コピー失敗", shareMode: "unsupported", copyOk: false,
        partAbsent: true,
        expectMessage: "リンクをコピーできませんでした。URLを長押ししてコピーしてください",
        expectUrl: true }
    ];
    for (const scene of scenes) await shareScenario(browser, origin, scene);
  } finally {
    await browser.close();
    server.close();
  }
});

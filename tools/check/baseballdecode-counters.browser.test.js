// BaseballDecode の部門ボタンと理論トグルの数字の確認。
// 数字は「その条件を選ぶと何語出るか」という候補数で、
// 部門以外の絞り込み（レイヤー・ポジション・検索・理論）を反映する。
// 部門を押してもほかの部門の候補数は変わらず、リセットで元に戻る。
// あわせて「前進守備」「バント守備」の検索で該当する語が見つかることを確かめる。
// ポジションで絞ったときは、全員が打者・走者になるため、
// roles に「打者・走者・コーチャー」が含まれる語はどのポジションでも候補に入る。
import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const CATEGORIES = [
  ["all", null],
  ["bat", "打者"],
  ["pit", "投手"],
  ["fld", "守備"],
  ["run", "走塁"],
  ["pos", "守備位置"],
  ["tac", "実戦戦術"]
];

function matchesSearch(word, query) {
  if (!query) return true;
  const q = query.toLowerCase();
  // 題名・翻訳・悩み・部門・役割に加えて、カード本文の文字も対象
  return [word.title, word.translation, word.drillName, word.category,
    ...word.symptoms, ...word.roles, ...word.bodyTexts]
    .some((text) => text.toLowerCase().includes(q));
}

// 部門の候補数（部門以外の絞り込みを反映）と、理論の候補数
// （理論以外の絞り込みを反映）を、語のデータから独立に数える
function expectedCounts(words, filters) {
  const base = words.filter((w) =>
    (filters.layer === "すべて" || w.layer === filters.layer)
    && (filters.role === "すべて" || w.roles.includes(filters.role)
      || w.roles.includes("打者・走者・コーチャー"))
    && (!filters.theory || w.hasTheory)
    && matchesSearch(w, filters.query));
  const counts = {};
  for (const [key, category] of CATEGORIES) {
    counts[key] = category === null
      ? base.length
      : base.filter((w) => w.category === category).length;
  }
  counts.theory = words.filter((w) =>
    (filters.layer === "すべて" || w.layer === filters.layer)
    && (filters.role === "すべて" || w.roles.includes(filters.role)
      || w.roles.includes("打者・走者・コーチャー"))
    && (filters.category === "すべて" || w.category === filters.category)
    && matchesSearch(w, filters.query)
    && w.hasTheory).length;
  counts.total = words.length;
  return counts;
}

async function readCounts(page) {
  return page.evaluate((keys) => {
    const counts = {};
    for (const key of keys) {
      counts[key] = Number(document.getElementById("cat-count-" + key).textContent);
    }
    counts.theory = Number(document.getElementById("theory-count-label").textContent.replace("語", ""));
    counts.total = Number(document.getElementById("total-count-badge").textContent);
    return counts;
  }, CATEGORIES.map(([key]) => key));
}

test("BaseballDecode category and theory counts follow the other filters", async function () {
  const server = await startServer(ROOT);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({
      viewport: { width: 375, height: 812 },
      reducedMotion: "reduce",
      timezoneId: "Asia/Tokyo",
      colorScheme: "dark"
    });
    const errors = [];
    context.on("page", (page) => page.on("pageerror", (e) => errors.push(e.message)));
    await context.route("**/*", async (route) => {
      const url = route.request().url();
      if (url.startsWith(origin) || url.startsWith("data:") || url.startsWith("blob:")) {
        return route.continue();
      }
      return route.abort();
    });
    const page = await context.newPage();
    try {
      await page.goto(origin + "/BaseballDecode/");
      await page.waitForTimeout(300);
      assert.deepEqual(errors, []);

      const words = await page.evaluate(() => WORDS_DATA.map((w) => ({
        id: w.id,
        layer: w.layer,
        category: w.category,
        roles: w.roles,
        title: w.title,
        symptoms: w.symptoms,
        translation: w.translation,
        drillName: w.drill.name,
        bodyTexts: [{ "打者": "打撃", "投手": "投球", "実戦戦術": "戦術" }[w.category],
          ...w.why, w.misconception,
          ...(w.theoryCompare ? [w.theoryCompare.traditional,
            w.theoryCompare.modern, w.theoryCompare.verdict] : []),
          ...w.drill.steps, w.drill.reps, w.drill.goal,
          w.diagramCaption, w.source].filter((text) => typeof text === "string"),
        hasTheory: Boolean(w.theoryCompare)
      })));
      const filters = {
        layer: "すべて", role: "すべて", category: "すべて", theory: false, query: ""
      };
      const check = async (label) => {
        assert.deepEqual(await readCounts(page), expectedCounts(words, filters),
          label + "：候補数が違います");
      };

      // 初期表示：全体の内訳と収録総数
      await check("初期表示");

      // ポジションで絞ると数字が変わる（ポジションとレイヤーは「絞り込み」の中）
      await page.locator("#filter-toggle-btn").click();
      await page.locator('.role-pill[data-role="捕手"]').click();
      await page.waitForTimeout(100);
      filters.role = "捕手";
      await check("ポジション「捕手」");
      assert.ok((await readCounts(page)).all < words.length,
        "ポジションで絞っても「すべて」の数字が変わっていません");

      // レイヤーで絞るとさらに変わる
      await page.locator('.layer-pill[data-layer="L2"]').click();
      await page.waitForTimeout(100);
      filters.layer = "L2";
      await check("捕手 × L2");

      // 部門を押しても、ほかの部門の候補数は変わらない（0にならない）
      const beforeCategory = await readCounts(page);
      await page.locator('.cat-pill[data-cat="守備位置"]').click();
      await page.waitForTimeout(100);
      filters.category = "守備位置";
      const afterCategory = await readCounts(page);
      for (const [key] of CATEGORIES) {
        assert.equal(afterCategory[key], beforeCategory[key],
          "部門を押したら部門の候補数が変わりました: " + key);
      }
      assert.ok(beforeCategory.fld > 0 && beforeCategory.tac > 0,
        "部門を押したらほかの部門の候補数が0になりました");
      await check("捕手 × L2 × 守備位置");

      // 理論トグルを入れると、部門の候補数も理論付きの語だけになる
      await page.locator("#theory-only-checkbox").check();
      await page.waitForTimeout(100);
      filters.theory = true;
      await check("捕手 × L2 × 守備位置 × 理論のみ");

      // リセットで元に戻る（表示が0件のときのボタンを使う）
      await page.getByRole("button", { name: "すべての用語を表示する" }).click();
      await page.waitForTimeout(100);
      filters.layer = "すべて";
      filters.role = "すべて";
      filters.category = "すべて";
      filters.theory = false;
      await check("リセット後");

      // 検索でも数字が反映され、前進守備の新語2語が見つかる
      await page.locator("#search-input").fill("前進守備");
      await page.waitForTimeout(100);
      filters.query = "前進守備";
      await check("検索「前進守備」");
      let cardsText = await page.locator("#cards-container").innerText();
      assert.ok(cardsText.includes("前進守備の指示（捕手が内野を前に出す判断）"),
        "検索「前進守備」で pos-008 が見つかりません");
      assert.ok(cardsText.includes("内野が前進守備のときの外野"),
        "検索「前進守備」で pos-009 が見つかりません");
      assert.ok(cardsText.includes("捕手自身が前に出る構え"),
        "検索「前進守備」で pos-005 が見つかりません");

      // 「バント守備」でもバントシフトの語が見つかる
      await page.locator("#search-input").fill("バント守備");
      await page.waitForTimeout(100);
      filters.query = "バント守備";
      await check("検索「バント守備」");
      cardsText = await page.locator("#cards-container").innerText();
      assert.ok(cardsText.includes("バントシフト（チャージとベースカバー）"),
        "検索「バント守備」で tac-001 が見つかりません");

      assert.deepEqual(errors, []);
    } finally {
      await context.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
});

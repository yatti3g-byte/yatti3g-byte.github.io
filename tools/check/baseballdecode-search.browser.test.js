// BaseballDecode の検索対象の確認。
// 題名・翻訳・悩み・部門・役割だけでなく、カード本文の文字
// （理由・よくある勘違い・理論比較・ドリルの手順と目安・図の説明・出典）でも
// 探せることと、部門ボタンの候補数が検索を反映することを確かめる。
// 検索の並びは、題名か悩みに当たった語が先、本文だけに当たった語が後で、
// それぞれの中は選んでいる並び順（最初は新しい順）のままであることも確かめる。
// 期待値は語のデータから数えるので、語を足してもそのまま使える。
import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");

// 分野の画面の表示名（index.html の CATEGORY_LABELS と同じ）。表示名でも検索で当たる
const CATEGORY_LABELS = { bat: "打撃", pit: "投球", fld: "守備", run: "走塁",
  pos: "守備位置", tac: "戦術" };
// 部門・役割の日本語名（index.html の CATEGORY_NAMES・ROLE_NAMES と同じ）。
// コード化の前と同じく、日本語名でも検索で当たる
const CATEGORY_NAMES = { bat: "打者", pit: "投手", fld: "守備", run: "走塁",
  pos: "守備位置", tac: "実戦戦術" };
const ROLE_NAMES = { pitcher: "投手", catcher: "捕手", first: "一塁手",
  second: "二塁手", third: "三塁手", short: "遊撃手", left: "左翼手",
  center: "中堅手", right: "右翼手", batter: "打者・走者・コーチャー" };

// 検索の対象になる文字（その語自身の本文。関連する語の題名や id は入れない）
function searchText(word) {
  const theory = word.theoryCompare || {};
  return [
    word.title, word.translation,
    CATEGORY_NAMES[word.category], CATEGORY_LABELS[word.category],
    ...word.symptoms, ...word.roles.map((r) => ROLE_NAMES[r] || r),
    ...word.why, word.misconception,
    theory.traditional, theory.modern, theory.verdict,
    word.drill.name, ...word.drill.steps, word.drill.reps, word.drill.goal,
    word.diagramCaption, word.source
  ].filter((text) => typeof text === "string").join("\n").toLowerCase();
}

// 題名か悩みに当たった語（検索で先に出る）
// 本文をカタカナの言い方にそろえたので、アプリは漢字の検索語をカタカナの言い方にも読みかえて探す（app.js の queryForms と同じ）
const JA_TERM_FORMS = [["打者走者", "バッターランナー"], ["本塁打", "ホームラン"], ["打者", "バッター"], ["走者", "ランナー"],
  ["投手", "ピッチャー"], ["本塁", "ホーム"], ["捕手", "キャッチャー"], ["遊撃手", "ショート"], ["一塁手", "ファースト"],
  ["二塁手", "セカンド"], ["三塁手", "サード"], ["左翼手", "レフト"], ["中堅手", "センター"], ["右翼手", "ライト"],
  ["安打", "ヒット"], ["失策", "エラー"], ["併殺", "ゲッツー"], ["暴投", "ワイルドピッチ"], ["捕逸", "パスボール"],
  ["四球", "フォアボール"], ["死球", "デッドボール"]];
function queryForms(query) {
  const q = query.toLowerCase();
  const k = JA_TERM_FORMS.reduce((s, [a, b]) => s.split(a).join(b), q);
  return k === q ? [q] : [q, k];
}
function hitText(text, query) { return queryForms(query).some((q) => text.includes(q)); }
function titleOrSymptomHit(word, query) {
  return [word.title, ...word.symptoms]
    .some((text) => hitText(text.toLowerCase(), query));
}

// 検索結果の期待順。words は分野順（WORDS_DATA の並び）で渡す。
// 題名・悩みの当たりが先、本文だけの当たりが後。それぞれの中は
// sortOrder（'new' は added の新しい順、同じ日は分野順）のまま
function expectedSearchTitles(words, query, sortOrder) {
  return words
    .map((word, index) => ({ word, index }))
    .filter(({ word }) => hitText(searchText(word), query))
    .sort((a, b) => {
      const rank = Number(!titleOrSymptomHit(a.word, query))
        - Number(!titleOrSymptomHit(b.word, query));
      if (rank !== 0) return rank;
      if (sortOrder === "new" && a.word.added !== b.word.added) {
        return a.word.added < b.word.added ? 1 : -1;
      }
      return a.index - b.index;
    })
    .map(({ word }) => word.title);
}

// 以前の対象（題名・翻訳・悩み・ドリル名・部門・役割）だけの文字
function oldSearchText(word) {
  return [word.title, word.translation, CATEGORY_NAMES[word.category],
    ...word.symptoms, ...word.roles.map((r) => ROLE_NAMES[r] || r),
    word.drill.name]
    .join("\n").toLowerCase();
}

test("BaseballDecode search also matches card body text", async function () {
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

      const words = await page.evaluate(() => WORDS_DATA);
      const cardTitles = async () => {
        const labels = await page.locator("#cards-container article")
          .evaluateAll((els) => els.map((el) => el.getAttribute("aria-label")));
        return labels.map((label) => label.replace(/^「/, "").replace(/」の詳細を開く$/, ""));
      };

      // 分野の表示名で検索すると、その分野の語はすべて出る
      for (const [cat, label] of Object.entries(CATEGORY_LABELS)) {
        await page.locator("#search-input").fill(label);
        await page.waitForTimeout(100);
        const shown = new Set(await cardTitles());
        const missing = words.filter((w) => w.category === cat && !shown.has(w.title)).map((w) => w.title);
        assert.deepEqual(missing, [], "検索「" + label + "」で分野の語が出ていません");
      }

      // 既存の検索語と、本文でしか見つからない検索語の両方を比べる
      const queries = ["前進守備", "バント守備", "本塁優先", "股関節から", "公認野球規則", "併殺",
        "打撃", "投球", "戦術",
        // コード化の前と同じく、部門・役割の日本語名でも当たる
        "投手", "打者", "守備位置", "実戦戦術", "一塁手", "打者・走者・コーチャー"];
      let sawBothRanks = false;
      for (const query of queries) {
        const expected = expectedSearchTitles(words, query, "new");
        assert.ok(expected.length > 0, "検索「" + query + "」の期待値が0件です");
        await page.locator("#search-input").fill(query);
        await page.waitForTimeout(100);
        assert.deepEqual(await cardTitles(), expected,
          "検索「" + query + "」の結果が違います");
        // 題名・悩みに当たった語と本文だけに当たった語の両方がある検索では、
        // 題名・悩みの当たりが必ず前に来る
        const hits = words.filter((w) => hitText(searchText(w), query));
        if (hits.some((w) => titleOrSymptomHit(w, query))
          && hits.some((w) => !titleOrSymptomHit(w, query))) {
          sawBothRanks = true;
          const shown = await cardTitles();
          const firstBodyOnly = shown.findIndex((title) =>
            !titleOrSymptomHit(words.find((w) => w.title === title), query));
          assert.ok(firstBodyOnly > 0,
            "検索「" + query + "」で題名・悩みに当たった語が先に出ていません");
          assert.ok(shown.slice(firstBodyOnly).every((title) =>
            !titleOrSymptomHit(words.find((w) => w.title === title), query)),
            "検索「" + query + "」で本文だけに当たった語が前に混ざっています");
        }
        // 部門ボタンの「すべて」の候補数も検索を反映する
        assert.equal(
          Number(await page.locator("#cat-count-all").innerText()), expected.length,
          "検索「" + query + "」で候補数が検索を反映していません");
      }

      assert.ok(sawBothRanks,
        "題名・悩みの当たりと本文だけの当たりの両方がある検索がありません（例の前提が変わっています）");

      // 分野順に切りかえても、題名・悩みの当たりが先で、それぞれの中は分野順
      await page.locator('.sort-pill[data-sort="category"]').click();
      await page.waitForTimeout(100);
      for (const query of queries) {
        await page.locator("#search-input").fill(query);
        await page.waitForTimeout(100);
        assert.deepEqual(await cardTitles(),
          expectedSearchTitles(words, query, "category"),
          "分野順の検索「" + query + "」の結果が違います");
      }
      await page.locator('.sort-pill[data-sort="new"]').click();
      await page.waitForTimeout(100);

      // 「本塁優先」は以前の対象にはなく、本文（理由・手順）で見つかる例
      assert.ok(!words.some((w) => oldSearchText(w).includes("本塁優先")),
        "「本塁優先」が以前の検索対象に含まれています（例の前提が変わっています）");
      await page.locator("#search-input").fill("本塁優先");
      await page.waitForTimeout(100);
      assert.ok((await cardTitles()).some((title) => title.includes("前進守備の指示")),
        "本文の言葉「本塁優先」で pos-008 が見つかりません");

      // 検索を消すと全語に戻る
      await page.locator("#search-input").fill("");
      await page.waitForTimeout(100);
      assert.equal((await cardTitles()).length, words.length,
        "検索を消しても全語に戻りません");

      assert.deepEqual(errors, []);
    } finally {
      await context.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
});

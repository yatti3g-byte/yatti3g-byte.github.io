// BaseballDecode の悩み・場面チップの折りたたみと、ポジション絞り込みの確認。
// 悩みは最初は代表12件だけ出し、「すべての悩み・場面を見る」で全部開き、
// 「悩み・場面を閉じる」で戻る。選択中の悩みは折りたたんでいても見え、
// チップを選ぶとカード一覧の先頭へ移動し、選択解除では移動しない。
// ポジションの選択肢に「打者・走者・コーチャー」はなく、
// その役割の語はどのポジションで絞っても出る（全員が打者・走者になるため）。
// 前の版でその役割を保存していた場合は「すべて」に戻り、ほかの保存は残る。
// ポジションと話の大きさは「絞り込み」の中にあり、ふだんは閉じている。選んだ条件は
// 外せるチップで見え、×で外せる。「悩みから探す」には絞り込みをかけないので、
// 絞り込み中でも、どの悩みを選んでも1語以上出る。
import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const COMMON_ROLE = "打者・走者・コーチャー";
const ROLES = ["すべて", "投手", "捕手", "一塁手", "二塁手", "三塁手",
  "遊撃手", "左翼手", "中堅手", "右翼手"];

async function newPage(browser, origin, init) {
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
  if (init) await page.addInitScript(init);
  await page.goto(origin + "/BaseballDecode/");
  await page.waitForTimeout(300);
  return { context, page, errors };
}

test("BaseballDecode symptom chips fold, keep the selection visible, and scroll to cards", async function () {
  const server = await startServer(ROOT);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  try {
    const { context, page, errors } = await newPage(browser, origin);
    try {
      assert.deepEqual(errors, []);
      const data = await page.evaluate(() => ({
        symptoms: [...new Set(WORDS_DATA.flatMap((w) => w.symptoms))],
        categories: [...new Set(WORDS_DATA.map((w) => w.category))]
      }));
      assert.ok(data.symptoms.length > 12, "悩みの数が折りたたみの前提より少ないです");

      await page.locator("#tab-symptom").click();
      await page.waitForTimeout(100);

      // 最初は代表12件だけ。部門が偏らないよう、6部門すべてから出ている
      const chipTexts = () => page.locator("#symptom-chips-container .symptom-chip")
        .allInnerTexts().then((texts) => texts.map((t) => t.trim()));
      const preview = await chipTexts();
      assert.equal(preview.length, 12, "折りたたんだときのチップが12件ではありません");
      const previewCategories = await page.evaluate((picked) => {
        const cats = new Set();
        for (const sym of picked) {
          const word = WORDS_DATA.find((w) => w.symptoms.includes(sym));
          if (word) cats.add(word.category);
        }
        return [...cats];
      }, preview);
      assert.deepEqual(previewCategories.sort(), data.categories.sort(),
        "代表の悩みが全部門から出ていません");
      const toggle = page.locator("#symptom-toggle-btn");
      assert.equal(await toggle.getAttribute("aria-expanded"), "false");
      assert.ok((await toggle.innerText()).includes("すべての悩み・場面を見る"),
        "開くボタンの文言が違います");
      assert.ok((await toggle.boundingBox()).height >= 44,
        "開くボタンのタップ領域が44px未満です");

      // 開くと全部出て、閉じると12件に戻る
      await toggle.click();
      await page.waitForTimeout(100);
      assert.equal((await chipTexts()).length, data.symptoms.length,
        "開いたときにすべての悩みが出ていません");
      assert.equal(await toggle.getAttribute("aria-expanded"), "true");
      assert.ok((await toggle.innerText()).includes("悩み・場面を閉じる"),
        "閉じるボタンの文言が違います");
      await toggle.click();
      await page.waitForTimeout(100);
      assert.deepEqual(await chipTexts(), preview, "閉じたときに代表12件に戻りません");

      // 代表にない悩みを選んでから閉じても、選択中のチップは見える
      await toggle.click();
      await page.waitForTimeout(100);
      const outside = data.symptoms.find((s) => !preview.includes(s));
      await page.evaluate((sym) => selectSymptom(sym), outside);
      await page.waitForTimeout(100);
      // 選択でカードへ移動しているので、悩みの欄へ戻って閉じる
      await page.evaluate(() => window.scrollTo(0, 0));
      await toggle.click();
      await page.waitForTimeout(100);
      const folded = await chipTexts();
      assert.equal(folded.length, 13, "選択中の悩みを足した13件になっていません");
      assert.ok(folded.includes(outside), "選択中の悩みが折りたたんで見えません");
      assert.equal(
        await page.locator("#symptom-chips-container .symptom-chip[aria-pressed=\"true\"]")
          .innerText().then((t) => t.trim()),
        outside, "選択中のチップが選ばれた状態になっていません");
      const status = await page.locator("#result-status-text").innerText();
      assert.ok(status.includes(outside), "選んだ悩みでカードが絞られていません");

      // 選択解除ではスクロールしない
      // （解除ボタンが画面に見えたままの位置。見えないと押すときに画面が動くため）
      await page.evaluate(() => window.scrollTo(0, 100));
      const beforeReset = await page.evaluate(() => window.scrollY);
      await page.locator("#reset-symptom-btn").click();
      await page.waitForTimeout(100);
      assert.equal(await page.evaluate(() => window.scrollY), beforeReset,
        "選択解除でスクロールしました");
      assert.equal((await chipTexts()).length, 12,
        "選択解除後に代表12件に戻っていません");

      // チップを選ぶと、件数の行が固定タブバーの下に見える位置へ移動する
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.locator("#symptom-chips-container .symptom-chip").first().click();
      await page.waitForTimeout(100);
      const positions = await page.evaluate(() => {
        const nav = document.querySelector("nav[aria-label=\"表示の切り替え\"]");
        const bar = document.getElementById("result-status-bar");
        const cards = document.getElementById("cards-container");
        return {
          scrollY: window.scrollY,
          navBottom: nav.getBoundingClientRect().bottom,
          barTop: bar.getBoundingClientRect().top,
          cardsTop: cards.getBoundingClientRect().top
        };
      });
      assert.ok(positions.scrollY > 0, "チップを選んでもスクロールしませんでした");
      assert.ok(positions.barTop >= positions.navBottom,
        "件数の行が固定タブバーに隠れています");
      assert.ok(positions.cardsTop < 812, "カード一覧が画面に入っていません");
      assert.deepEqual(errors, []);
    } finally {
      await context.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
});

test("BaseballDecode position filter has no batter role and always shows common-role words", async function () {
  const server = await startServer(ROOT);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  try {
    const { context, page, errors } = await newPage(browser, origin);
    try {
      assert.deepEqual(errors, []);
      const buttonRoles = await page.locator(".role-pill")
        .evaluateAll((btns) => btns.map((b) => b.dataset.role));
      assert.deepEqual(buttonRoles, ROLES,
        "ポジションの選択肢が「すべて」と9つの守備位置になっていません");

      const words = await page.evaluate(() => WORDS_DATA.map((w) => ({
        title: w.title, roles: w.roles
      })));
      const commonOnly = words.filter((w) =>
        w.roles.length === 1 && w.roles[0] === COMMON_ROLE);
      assert.ok(commonOnly.length > 0, "打者・走者だけの語がありません");

      // どのポジションで絞っても、打者・走者だけの語が出て、件数が合う
      // （ポジションは「絞り込み」の中）
      await page.locator("#filter-toggle-btn").click();
      for (const role of ROLES.slice(1)) {
        await page.locator(`.role-pill[data-role="${role}"]`).click();
        await page.waitForTimeout(50);
        const expected = words.filter((w) =>
          w.roles.includes(role) || w.roles.includes(COMMON_ROLE)).length;
        const status = await page.locator("#result-status-text").innerText();
        assert.equal(status, `${expected} 語を表示中`,
          `ポジション「${role}」の表示件数が合いません`);
        const cardsText = await page.locator("#cards-container").innerText();
        assert.ok(cardsText.includes(commonOnly[0].title),
          `ポジション「${role}」で打者・走者だけの語が出ていません`);
        // 部門ボタンの「すべて」の候補数も同じ判定で数える
        assert.equal(
          Number(await page.locator("#cat-count-all").innerText()), expected,
          `ポジション「${role}」の候補数が合いません`);
      }
      assert.deepEqual(errors, []);
    } finally {
      await context.close();
    }

    // 前の版で「打者・走者・コーチャー」を保存していた場合は「すべて」に戻り、
    // 見返すカードなどほかの保存は残る
    const saved = await newPage(browser, origin, () => {
      localStorage.setItem("baseballdecode-pinned", JSON.stringify(["bat-001"]));
      localStorage.setItem("baseballdecode-role",
        JSON.stringify("打者・走者・コーチャー"));
      localStorage.setItem("baseballdecode-layer", JSON.stringify("L2"));
    });
    try {
      assert.deepEqual(saved.errors, []);
      assert.equal(
        await saved.page.locator('.role-pill[data-role="すべて"]')
          .getAttribute("aria-pressed"),
        "true", "保存済みの打者・走者が「すべて」に戻っていません");
      assert.equal(
        await saved.page.locator('.layer-pill[data-layer="L2"]')
          .getAttribute("aria-pressed"),
        "true", "レイヤーの保存が残っていません");
      assert.equal(await saved.page.locator("#pin-count-badge").innerText(), "1",
        "見返すカードの保存が残っていません");
      const toast = await saved.page.locator("#toast-message").innerText();
      assert.ok(!toast.includes("読めなかった"),
        "保存済みの打者・走者が読めない保存内容として扱われています");
      const broken = await saved.page.evaluate(() =>
        localStorage.getItem("baseballdecode-role-broken"));
      assert.equal(broken, null, "読めなかった保存内容として残されています");
    } finally {
      await saved.context.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
});

test("BaseballDecode filters sit in a closed panel, show removable chips, and never empty the symptom tab", async function () {
  const server = await startServer(ROOT);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  try {
    const { context, page, errors } = await newPage(browser, origin);
    try {
      assert.deepEqual(errors, []);
      // ふだんは閉じている
      assert.ok(!(await page.locator("#filter-panel").isVisible()), "絞り込みの欄が最初から開いています");
      assert.equal(await page.locator("#filter-toggle-btn").getAttribute("aria-expanded"), "false");
      assert.equal(await page.locator("#active-filters button").count(), 0);

      // 開いて、投手・個別の技術・昔と今を選ぶ
      await page.locator("#filter-toggle-btn").click();
      assert.equal(await page.locator("#filter-toggle-btn").getAttribute("aria-expanded"), "true");
      await page.locator('.role-pill[data-role="投手"]').click();
      await page.locator('.layer-pill[data-layer="L3"]').click();
      await page.locator("#theory-only-checkbox").check();
      await page.locator("#filter-toggle-btn").click();
      assert.ok(!(await page.locator("#filter-panel").isVisible()), "絞り込みの欄が閉じません");
      const chips = await page.locator("#active-filters button").allInnerTexts();
      assert.equal(chips.length, 3, "選んだ条件のチップが3つ出ていません");
      assert.equal(await page.locator("#filter-active-count").innerText(), "3");
      for (const b of await page.locator("#active-filters button").all()) {
        assert.ok((await b.boundingBox()).height >= 44, "外すチップの高さが44px未満です");
      }

      // 悩みから探す：絞り込み中でも、どの悩みを選んでも1語以上出る
      await page.locator("#tab-symptom").click();
      const result = await page.evaluate(() => {
        const all = [...new Set(WORDS_DATA.flatMap((w) => w.symptoms))];
        const empty = [];
        for (const sym of all) {
          selectSymptom(sym);
          if (document.querySelectorAll("#cards-container [aria-label]").length === 0) empty.push(sym);
          selectSymptom(null);
        }
        return { total: all.length, empty };
      });
      assert.ok(result.total > 0);
      assert.deepEqual(result.empty, [], "絞り込み中に0件になる悩みがあります");

      // 言葉から探すに戻り、チップの×で1つずつ外せる
      await page.locator("#tab-all").click();
      await page.locator("#active-filters button").first().click();
      assert.equal(await page.locator("#active-filters button").count(), 2);
      assert.equal(await page.locator('.role-pill[data-role="すべて"]').getAttribute("aria-pressed"), "true");
      await page.locator("#active-filters button").first().click();
      await page.locator("#active-filters button").first().click();
      assert.equal(await page.locator("#active-filters button").count(), 0);
      assert.ok(!(await page.locator("#filter-active-count").isVisible()), "数字が消えていません");
      assert.equal(await page.evaluate(() => WORDS_DATA.length),
        Number((await page.locator("#result-status-text").innerText()).match(/\d+/)[0]),
        "すべて外したのに全語が出ていません");
      assert.deepEqual(errors, []);
    } finally {
      await context.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
});

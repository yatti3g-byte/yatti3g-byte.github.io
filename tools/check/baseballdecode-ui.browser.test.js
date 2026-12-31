// BaseballDecode の悩み・場面チップの折りたたみと、ポジション絞り込みの確認。
// 悩みは最初は代表12件だけ出し、「すべての悩み・場面を見る」で全部開き、
// 「悩み・場面を閉じる」で戻る。選択中の悩みは折りたたんでいても見え、
// チップを選ぶとカード一覧の先頭へ移動し、選択解除では移動しない。
// ポジションの選択肢に「打者・走者・コーチャー」はなく、
// 「打撃・走塁の語も出す」がオンのときは、その役割の語がどのポジションでも出る
// （全員が打者・走者になるため）。オフのときは選んだポジションの語だけが出る。
// 投手が主役の語（pit-032 など）には打者・走者の役割が付いていない。
// 前の版でその役割を保存していた場合は「すべて」に戻り、ほかの保存は残る。
// ポジションと話の大きさは「絞り込み」の中にあり、ふだんは閉じている。選んだ条件は
// 外せるチップで見え、×で外せる。「悩みから探す」には絞り込みをかけないので、
// 絞り込み中でも、どの悩みを選んでも1語以上出る。
// 一覧の並び順は「新しい順」（最初）と「分野順」を切りかえられ、選んだ並び順は
// 保存される。読めない保存値は「新しい順」に戻る。悩みから探す・見返すの並びは
// 今のまま。足してから14日以内の語には一覧に「新」が出る（日付を固定して確かめる）。
import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const COMMON_ROLE = "batter";
const ROLES = ["all", "pitcher", "catcher", "first", "second", "third",
  "short", "left", "center", "right"];

async function newPage(browser, origin, init, beforeGoto, path = "/BaseballDecode/") {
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
  if (beforeGoto) await beforeGoto(page);
  await page.goto(origin + path);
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
        await saved.page.locator('.role-pill[data-role="all"]')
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

    // コード化の前の版で保存された日本語の役割名は、コードへ読みかえる。
    // 「すべて」も同じ。読めない値は今までどおり初めの状態に戻り、
    // 元の内容は broken キーに残る
    for (const [savedValue, wantRole] of [["投手", "pitcher"],
      ["右翼手", "right"], ["すべて", "all"]]) {
      const legacy = await newPage(browser, origin);
      try {
        await legacy.page.evaluate((v) =>
          localStorage.setItem("baseballdecode-role", JSON.stringify(v)), savedValue);
        await legacy.page.reload();
        await legacy.page.waitForTimeout(300);
        assert.deepEqual(legacy.errors, []);
        assert.equal(
          await legacy.page.locator(`.role-pill[data-role="${wantRole}"]`)
            .getAttribute("aria-pressed"),
          "true", "旧い保存値「" + savedValue + "」が読みかえられていません");
        assert.equal(await legacy.page.evaluate(() =>
          localStorage.getItem("baseballdecode-role-broken")), null,
          "旧い保存値「" + savedValue + "」が読めない保存内容として扱われています");
      } finally {
        await legacy.context.close();
      }
    }
    const brokenRole = await newPage(browser, origin);
    try {
      await brokenRole.page.evaluate(() =>
        localStorage.setItem("baseballdecode-role", JSON.stringify("なにこれ")));
      await brokenRole.page.reload();
      await brokenRole.page.waitForTimeout(300);
      assert.equal(
        await brokenRole.page.locator('.role-pill[data-role="all"]')
          .getAttribute("aria-pressed"),
        "true", "読めない役割の保存値で初めの状態に戻っていません");
      assert.ok(await brokenRole.page.evaluate(() =>
        localStorage.getItem("baseballdecode-role-broken")),
        "読めなかった保存内容が broken キーに残っていません");
    } finally {
      await brokenRole.context.close();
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
      await page.locator('.role-pill[data-role="pitcher"]').click();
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
      assert.equal(await page.locator('.role-pill[data-role="all"]').getAttribute("aria-pressed"), "true");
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

test("BaseballDecode list sort toggles, is saved, and marks new words for 14 days", async function () {
  const server = await startServer(ROOT);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  try {
    const cardTitles = (page) => page.locator("#cards-container article")
      .evaluateAll((els) => els.map((el) =>
        el.getAttribute("aria-label").replace(/^「/, "").replace(/」の詳細を開く$/, "")));
    // words は分野順（WORDS_DATA の並び）。新しい順は added の新しい順、同じ日は分野順
    const newOrderTitles = (words) => words
      .map((word, index) => ({ word, index }))
      .sort((a, b) => (a.word.added === b.word.added
        ? a.index - b.index
        : (a.word.added < b.word.added ? 1 : -1)))
      .map(({ word }) => word.title);

    // 最初は新しい順。分野順に切りかえると保存され、読み直しても残る
    const first = await newPage(browser, origin);
    try {
      assert.deepEqual(first.errors, []);
      const words = await first.page.evaluate(() => WORDS_DATA.map((w) => ({
        id: w.id, title: w.title, added: w.added
      })));
      for (const sort of ["new", "category"]) {
        const btn = first.page.locator(`.sort-pill[data-sort="${sort}"]`);
        assert.ok((await btn.boundingBox()).height >= 44,
          "並び順ボタンのタップ領域が44px未満です: " + sort);
      }
      assert.equal(await first.page.locator('.sort-pill[data-sort="new"]')
        .getAttribute("aria-pressed"), "true", "最初が新しい順になっていません");
      assert.equal(await first.page.locator('.sort-pill[data-sort="category"]')
        .getAttribute("aria-pressed"), "false");
      assert.deepEqual(await cardTitles(first.page), newOrderTitles(words),
        "新しい順の並びが違います");

      await first.page.locator('.sort-pill[data-sort="category"]').click();
      await first.page.waitForTimeout(100);
      assert.equal(await first.page.locator('.sort-pill[data-sort="category"]')
        .getAttribute("aria-pressed"), "true", "分野順に切りかわりません");
      assert.deepEqual(await cardTitles(first.page), words.map((w) => w.title),
        "分野順の並びが違います");
      assert.equal(await first.page.evaluate(() =>
        localStorage.getItem("baseballdecode-sort")), JSON.stringify("category"),
        "選んだ並び順が保存されていません");

      await first.page.reload();
      await first.page.waitForTimeout(300);
      assert.equal(await first.page.locator('.sort-pill[data-sort="category"]')
        .getAttribute("aria-pressed"), "true", "読み直したら並び順が戻っています");
      assert.deepEqual(await cardTitles(first.page), words.map((w) => w.title),
        "読み直したら分野順の並びが変わっています");

      // 悩みから探す・見返すの並びは、並び順の切りかえにかかわらず今のまま
      const otherTabOrder = await first.page.evaluate(() => {
        switchTab("symptom");
        const symptom = getFilteredWords().map((w) => w.id);
        switchTab("pinned");
        const pinned = getFilteredWords().map((w) => w.id);
        switchTab("all");
        return { symptom, pinned };
      });
      assert.deepEqual(otherTabOrder.symptom, words.map((w) => w.id),
        "悩みから探すの並びが変わっています");
      assert.deepEqual(otherTabOrder.pinned, [], "見返すの並びの前提が違います");

      await first.page.locator('.sort-pill[data-sort="new"]').click();
      await first.page.waitForTimeout(100);
      assert.deepEqual(await cardTitles(first.page), newOrderTitles(words),
        "新しい順に戻りません");
      assert.equal(await first.page.evaluate(() =>
        localStorage.getItem("baseballdecode-sort")), JSON.stringify("new"),
        "新しい順が保存されていません");
      assert.deepEqual(first.errors, []);
    } finally {
      await first.context.close();
    }

    // 読めない保存値（知らない値・壊れたJSON）は「新しい順」に戻り、
    // 見返すカードなどほかの保存は残る
    for (const savedSort of [JSON.stringify("oldest"), "not-json"]) {
      const page2 = await newPage(browser, origin, null, async (page) => {
        await page.addInitScript((value) => {
          localStorage.setItem("baseballdecode-pinned", JSON.stringify(["bat-001"]));
          localStorage.setItem("baseballdecode-sort", value);
        }, savedSort);
      });
      try {
        assert.deepEqual(page2.errors, []);
        assert.equal(await page2.page.locator('.sort-pill[data-sort="new"]')
          .getAttribute("aria-pressed"), "true",
          "読めない並び順が新しい順に戻っていません: " + savedSort);
        assert.equal(await page2.page.locator("#pin-count-badge").innerText(), "1",
          "見返すカードの保存が残っていません");
      } finally {
        await page2.context.close();
      }
    }

    // 「新」の印は足してから14日以内だけに出る（日付を固定して確かめる）
    const probe = await newPage(browser, origin);
    let words;
    try {
      words = await probe.page.evaluate(() => WORDS_DATA.map((w) => ({
        id: w.id, title: w.title, added: w.added
      })));
    } finally {
      await probe.context.close();
    }
    const oldest = words.map((w) => w.added).sort()[0];
    const addDays = (dateText, days) => {
      const [y, m, d] = dateText.split("-").map(Number);
      return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
    };
    const daysBetween = (from, to) => {
      const parse = (t) => {
        const [y, m, d] = t.split("-").map(Number);
        return Date.UTC(y, m - 1, d);
      };
      return Math.round((parse(to) - parse(from)) / 86400000);
    };
    const metaByTitle = (page) => page.evaluate(() =>
      [...document.querySelectorAll("#cards-container article")].map((el) => ({
        title: el.getAttribute("aria-label").replace(/^「/, "").replace(/」の詳細を開く$/, ""),
        meta: [...el.querySelectorAll(".bd-card-meta span")].map((s) => s.textContent)
      })));
    const assertNewMarks = async (page, today) => {
      const byTitle = new Map(words.map((w) => [w.title, w]));
      for (const card of await metaByTitle(page)) {
        const word = byTitle.get(card.title);
        const days = daysBetween(word.added, today);
        assert.equal(card.meta.includes("新"), days >= 0 && days <= 14,
          today + " に " + word.id + "（added " + word.added + "）の「新」の印が違います");
      }
    };
    // 一番古い語がちょうど14日目になる日は「新」が出て、翌日は出ない
    const day14 = addDays(oldest, 14);
    const dated = await newPage(browser, origin, null, async (page) => {
      await page.clock.install({ time: new Date(day14 + "T10:00:00+09:00") });
    });
    try {
      assert.deepEqual(dated.errors, []);
      await assertNewMarks(dated.page, day14);
      await dated.page.clock.setFixedTime(
        new Date(addDays(day14, 1) + "T10:00:00+09:00"));
      await dated.page.evaluate(() => renderCards());
      await dated.page.waitForTimeout(100);
      await assertNewMarks(dated.page, addDays(day14, 1));
      // 日付の部品がないときは印を出さない
      await dated.page.evaluate(() => { delete window.DTDateTime; renderCards(); });
      await dated.page.waitForTimeout(100);
      for (const card of await metaByTitle(dated.page)) {
        assert.ok(!card.meta.includes("新"),
          "日付の部品がないのに「新」が出ています: " + card.title);
      }
      assert.deepEqual(dated.errors, []);
    } finally {
      await dated.context.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
});

test("BaseballDecode UI strings come from the table and legacy layer value is read as all", async function () {
  const server = await startServer(ROOT);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  try {
    // 画面の文言は対応表から取り、表にない key を使ったら記録される
    const first = await newPage(browser, origin);
    try {
      assert.deepEqual(first.errors, []);
      const check = await first.page.evaluate(() => {
        const table = window.BD_UI_STRINGS && window.BD_UI_STRINGS.ja;
        const keys = [...document.querySelectorAll(
          "[data-i18n],[data-i18n-aria],[data-i18n-placeholder]")]
          .flatMap((el) => ["data-i18n", "data-i18n-aria", "data-i18n-placeholder"]
            .map((attr) => el.getAttribute(attr)).filter(Boolean));
        return {
          tableSize: table ? Object.keys(table).length : 0,
          missingKeys: keys.filter((key) => !table || !(key in table)),
          missing: window.BD_UI_MISSING_STRINGS.slice(),
          // そろえた言葉が元に戻らないよう、使わない言い方を確かめる
          bannedWords: Object.entries(table || {})
            .filter(([, value]) => ["ピン", "理論", "vs", "！", "完了"]
              .some((word) => String(value).includes(word)))
            .map(([key]) => key),
          tabAll: document.getElementById("tab-all").textContent,
          searchPlaceholder: document.getElementById("search-input").placeholder
        };
      });
      assert.ok(check.tableSize > 0, "画面文言の対応表がありません");
      assert.deepEqual(check.missingKeys, [],
        "対応表にない key が静的なHTMLにあります");
      assert.deepEqual(check.missing, [],
        "対応表にない key が使われています");
      assert.deepEqual(check.bannedWords, [],
        "画面の文言に使わない言い方が残っています");
      assert.equal(check.tabAll, "言葉から探す");
      assert.equal(check.searchPlaceholder, "言葉で検索（例：腰を落とせ、バックアップ）");
      // 表にない key は key をそのまま返し、記録に残る
      const unknown = await first.page.evaluate(() => ({
        text: t("__missing__"),
        missing: window.BD_UI_MISSING_STRINGS.slice()
      }));
      assert.equal(unknown.text, "__missing__");
      assert.deepEqual(unknown.missing, ["__missing__"]);
      assert.deepEqual(first.errors, []);
    } finally {
      await first.context.close();
    }

    // コード化の前の版で保存されたレイヤーの「すべて」は 'all' に読みかえられ、
    // 次に保存するとコードで保存される。ほかの保存は残る
    const legacy = await newPage(browser, origin, () => {
      localStorage.setItem("baseballdecode-pinned", JSON.stringify(["bat-001"]));
      localStorage.setItem("baseballdecode-layer", JSON.stringify("すべて"));
    });
    try {
      assert.deepEqual(legacy.errors, []);
      assert.equal(
        await legacy.page.locator('.layer-pill[data-layer="all"]')
          .getAttribute("aria-pressed"),
        "true", "旧いレイヤーの保存値が「すべて」に読みかえられていません");
      assert.equal(await legacy.page.locator("#pin-count-badge").innerText(), "1",
        "見返すカードの保存が残っていません");
      assert.equal(await legacy.page.evaluate(() =>
        localStorage.getItem("baseballdecode-layer-broken")), null,
        "旧いレイヤーの保存値が読めない保存内容として扱われています");
      await legacy.page.evaluate(() => saveToStorage());
      assert.equal(await legacy.page.evaluate(() =>
        localStorage.getItem("baseballdecode-layer")), JSON.stringify("all"),
        "レイヤーがコードで保存されていません");
    } finally {
      await legacy.context.close();
    }

    // 読めないレイヤーの保存値は今までどおり初めの状態に戻り、
    // 元の内容は broken キーに残る
    const broken = await newPage(browser, origin, () => {
      localStorage.setItem("baseballdecode-layer", JSON.stringify("なにこれ"));
    });
    try {
      assert.deepEqual(broken.errors, []);
      assert.equal(
        await broken.page.locator('.layer-pill[data-layer="all"]')
          .getAttribute("aria-pressed"),
        "true", "読めないレイヤーの保存値で初めの状態に戻っていません");
      assert.ok(await broken.page.evaluate(() =>
        localStorage.getItem("baseballdecode-layer-broken")),
        "読めなかった保存内容が broken キーに残っていません");
    } finally {
      await broken.context.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
});

test("BaseballDecode hitting-and-running switch filters common-role words and is saved per language", async function () {
  const server = await startServer(ROOT);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  try {
    const { context, page, errors } = await newPage(browser, origin);
    try {
      assert.deepEqual(errors, []);
      await page.locator("#filter-toggle-btn").click();
      // ポジションが「すべて」のときは切りかえを出さない
      assert.ok(!(await page.locator("#common-role-row").isVisible()),
        "「すべて」のときに切りかえが出ています");
      await page.locator('.role-pill[data-role="left"]').click();
      await page.waitForTimeout(50);
      assert.ok(await page.locator("#common-role-row").isVisible(),
        "ポジションを選んでも切りかえが出ていません");
      assert.ok((await page.locator("#common-role-row").boundingBox()).height >= 44,
        "切りかえのタップ領域が44px未満です");
      // 初めはオン。打撃・走塁の語は出るが、投手が主役の pit-032 は出ない
      assert.equal(await page.locator("#common-role-checkbox").isChecked(), true);
      const onIds = await page.evaluate(() => getFilteredWords().map((w) => w.id));
      assert.ok(!onIds.includes("pit-032"), "左翼で絞って pit-032 が出ています");
      assert.ok(onIds.some((id) => id.startsWith("bat-")), "オンなのに打撃の語が出ていません");
      assert.ok(onIds.some((id) => id.startsWith("run-")), "オンなのに走塁の語が出ていません");
      const pit032Title = await page.evaluate(() =>
        WORDS_DATA.find((w) => w.id === "pit-032").title);
      assert.ok(!(await page.locator("#cards-container").innerText()).includes(pit032Title),
        "左翼で絞って pit-032 のカードが出ています");

      // オフにすると、選んだポジションの語だけになり、打撃・走塁の語は出ない
      await page.locator("#common-role-checkbox").uncheck();
      await page.waitForTimeout(50);
      const off = await page.evaluate(() => ({
        ids: getFilteredWords().map((w) => w.id),
        categories: getFilteredWords().map((w) => w.category),
        want: WORDS_DATA.filter((w) => w.roles.includes("left")).map((w) => w.id)
      }));
      assert.deepEqual(off.ids.slice().sort(), off.want.slice().sort(),
        "オフのときに左翼の語だけになっていません");
      assert.ok(!off.categories.includes("bat") && !off.categories.includes("run"),
        "オフなのに打撃・走塁の語が出ています");
      // 保存はコードの値で、日本語版のキーだけに書く
      assert.equal(await page.evaluate(() =>
        localStorage.getItem("baseballdecode-common-role")), JSON.stringify("off"));
      assert.equal(await page.evaluate(() =>
        localStorage.getItem("baseballdecode-en-common-role")), null,
        "日本語版の切りかえが英語版のキーに書かれています");
      // 読み直してもオフのまま
      await page.reload();
      await page.waitForTimeout(300);
      assert.equal(await page.locator("#common-role-checkbox").isChecked(), false,
        "読み直したら切りかえがオンに戻っています");
      assert.deepEqual(errors, []);

      // 英語版は別のキーで、初めはオン。同じ絞り込みになる
      await page.goto(origin + "/BaseballDecode/en/");
      await page.waitForTimeout(300);
      await page.locator("#filter-toggle-btn").click();
      assert.ok(!(await page.locator("#common-role-row").isVisible()),
        "英語版で「すべて」のときに切りかえが出ています");
      await page.locator('.role-pill[data-role="left"]').click();
      await page.waitForTimeout(50);
      assert.ok((await page.locator("#common-role-row").innerText())
        .includes("Also show hitting and running terms"),
        "英語版の切りかえの文言が違います");
      assert.equal(await page.locator("#common-role-checkbox").isChecked(), true,
        "日本語版のオフが英語版にも効いています");
      const enOnIds = await page.evaluate(() => getFilteredWords().map((w) => w.id));
      assert.ok(!enOnIds.includes("pit-032"), "英語版で左翼に絞って pit-032 が出ています");
      await page.locator("#common-role-checkbox").uncheck();
      await page.waitForTimeout(50);
      const enCategories = await page.evaluate(() =>
        getFilteredWords().map((w) => w.category));
      assert.ok(!enCategories.includes("bat") && !enCategories.includes("run"),
        "英語版でオフなのに打撃・走塁の語が出ています");
      assert.equal(await page.evaluate(() =>
        localStorage.getItem("baseballdecode-en-common-role")), JSON.stringify("off"));
      assert.deepEqual(errors, []);
    } finally {
      await context.close();
    }

    // 読めない保存値はオンに戻り、元の内容は broken キーに残る
    const broken = await newPage(browser, origin, () => {
      localStorage.setItem("baseballdecode-role", JSON.stringify("left"));
      localStorage.setItem("baseballdecode-common-role", JSON.stringify("なにこれ"));
    });
    try {
      assert.equal(await broken.page.locator("#common-role-checkbox").isChecked(), true,
        "読めない保存値でオンに戻っていません");
      assert.ok(await broken.page.evaluate(() =>
        localStorage.getItem("baseballdecode-common-role-broken")),
        "読めなかった保存内容が broken キーに残っていません");
      assert.deepEqual(broken.errors, []);
    } finally {
      await broken.context.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
});

test("BaseballDecode language switch links to the same page and keeps the hash", async function () {
  const server = await startServer(ROOT);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  try {
    // 日本語版のトップ：今の言語は太字・リンクなし、English は英語版へのリンク
    const ja = await newPage(browser, origin, null, null, "/BaseballDecode/#bat-017");
    try {
      const nav = ja.page.locator("[data-lang-switch]").first();
      assert.equal(await nav.locator("strong").innerText(), "日本語");
      assert.equal(await nav.locator("strong").getAttribute("lang"), "ja");
      assert.equal(await nav.locator("a").count(), 2);
      const enLink = nav.locator('a[data-lang="en"]');
      assert.equal(await enLink.innerText(), "English");
      assert.equal(await enLink.getAttribute("lang"), "en");
      assert.ok((await enLink.getAttribute("href")).endsWith("/BaseballDecode/en/#bat-017"),
        "開いている語のハッシュが英語版へのリンクに付いていません");
      const esLink = nav.locator('a[data-lang="es"]');
      assert.equal(await esLink.innerText(), "Español");
      assert.equal(await esLink.getAttribute("lang"), "es");
      assert.ok((await esLink.getAttribute("href")).endsWith("/BaseballDecode/es/#bat-017"),
        "開いている語のハッシュがスペイン語版へのリンクに付いていません");
      const box = await enLink.boundingBox();
      assert.ok(box.height >= 44, "言語切りかえのタップ領域が44px未満です");
      // カードを開いている間はカード上部の切りかえを押すと、英語版の同じ語が開く
      const modalLink = ja.page.locator('#detail-modal a[data-lang="en"]');
      assert.ok((await modalLink.getAttribute("href")).endsWith("/BaseballDecode/en/#bat-017"),
        "カード上部の切りかえにハッシュが付いていません");
      await modalLink.click();
      await ja.page.waitForURL("**/BaseballDecode/en/#bat-017");
      await ja.page.waitForTimeout(300);
      assert.ok((await ja.page.locator("body").innerText()).includes("Separation"),
        "英語版で同じ語が開いていません");
      assert.deepEqual(ja.errors, []);
    } finally {
      await ja.context.close();
    }

    // 英語版のトップ：日本語は日本語版へのリンク（ハッシュなしのときは付けない）
    const en = await newPage(browser, origin, null, null, "/BaseballDecode/en/");
    try {
      const nav = en.page.locator("[data-lang-switch]").first();
      assert.equal(await nav.locator("strong").innerText(), "English");
      assert.equal(await nav.locator("strong").getAttribute("lang"), "en");
      const jaLink = nav.locator('a[data-lang="ja"]');
      assert.equal(await jaLink.innerText(), "日本語");
      assert.equal(await jaLink.getAttribute("lang"), "ja");
      assert.ok((await jaLink.getAttribute("href")).endsWith("/BaseballDecode/"),
        "日本語版へのリンク先が違います");
      assert.deepEqual(en.errors, []);
    } finally {
      await en.context.close();
    }

    // 使い方ページどうしも行き来できる
    for (const [path, current, other, suffix] of [
      ["/BaseballDecode/help.html", "日本語", "en", "/BaseballDecode/en/help.html"],
      ["/BaseballDecode/en/help.html", "English", "ja", "/BaseballDecode/help.html"],
      ["/BaseballDecode/es/help.html", "Español", "ja", "/BaseballDecode/help.html"]
    ]) {
      const help = await newPage(browser, origin, null, null, path);
      try {
        const nav = help.page.locator("[data-lang-switch]");
        assert.equal(await nav.locator("strong").innerText(), current);
        const link = nav.locator(`a[data-lang="${other}"]`);
        assert.ok((await link.getAttribute("href")).endsWith(suffix),
          path + " の言語切りかえのリンク先が違います");
        const box = await link.boundingBox();
        assert.ok(box.height >= 44, path + " の言語切りかえのタップ領域が44px未満です");
        assert.deepEqual(help.errors, []);
      } finally {
        await help.context.close();
      }
    }

    // ポータル（直下）と DugoutTools の専用ページの言語の行に、英語版のあるアプリが並ぶ。
    // 2つのページの行は同じ（PORTAL.md §7：直下のページとこのページを同じPRで直す）
    const langRows = [];
    for (const path of ["/", "/DugoutTools/"]) {
      const portal = await newPage(browser, origin, null, null, path);
      try {
        const hrefs = await portal.page.locator(".langs a")
          .evaluateAll((els) => els.map((e) => e.getAttribute("href")));
        // 並びは DUGOUTTOOLS.md §2 の台帳の順（PORTAL.md §3）
        assert.deepEqual(hrefs, ["/TapScore/en/", "/TapScore/es/", "/PitchCount/en/", "/PitchCount/es/", "/form-note-en/", "/form-note-es/", "/CoachSync/en/", "/CoachSync/es/", "/BaseballDecode/en/", "/BaseballDecode/es/"], path + " の言語の行");
        langRows.push(await portal.page.locator(".langs").innerHTML());
        assert.deepEqual(portal.errors, []);
      } finally {
        await portal.context.close();
      }
    }
    assert.equal(langRows[1], langRows[0], "直下と DugoutTools の専用ページの言語の行が同じ");
  } finally {
    await browser.close();
    server.close();
  }
});

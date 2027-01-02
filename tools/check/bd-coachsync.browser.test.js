// BaseballDecode のドリルを CoachSync のグループ練習に足す確認。
// 渡し方は /CoachSync/#bd=<encodeURIComponentしたJSON>（localStorage は使わない）。
import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");

async function openContext(browser, opts = {}) {
  const context = await browser.newContext({
    viewport: { width: 375, height: 812 },
    reducedMotion: "reduce",
    timezoneId: "Asia/Tokyo",
    colorScheme: opts.dark ? "dark" : "light"
  });
  const errors = [];
  context.on("page", (page) => page.on("pageerror", (e) => errors.push(e.message)));
  await context.route("**/*", async (route) => {
    const url = route.request().url();
    if (url.startsWith(opts.origin) || url.startsWith("data:") || url.startsWith("blob:")) return route.continue();
    return route.abort();
  });
  return { context, errors };
}

function bdHash(items, v = 1) {
  return "#bd=" + encodeURIComponent(JSON.stringify({ v, items }));
}
const item = (id, name, cat, goal = "成功のサイン", extra = {}) => ({ id, name, cat, goal, ...extra });

async function state(page) {
  return page.evaluate(() => JSON.parse(JSON.stringify(appState)));
}
async function setPositionLayout(page) {
  await page.evaluate(() => setLayout("position"));
  await page.waitForTimeout(100);
}

// a-1. カード詳細のボタン（1件）→ 確認画面 → 班に入る → 再読み込みで2回入らない → 保存・読み直し
test("BD drill from card detail joins the battery group and survives save/reload", async function () {
  const server = await startServer(ROOT);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  try {
    const { context, errors } = await openContext(browser, { origin, dark: true });
    const page = await context.newPage();
    try {
      // ポジション別の班（バッテリー・内野・外野）がある状態から始める
      await page.goto(origin + "/CoachSync/");
      await page.waitForTimeout(200);
      await setPositionLayout(page);
      await page.evaluate(() => saveCurrentPlan());
      await page.waitForTimeout(100);

      await page.goto(origin + "/BaseballDecode/#pit-001");
      await page.waitForTimeout(300);
      const btn = page.locator("#modal-coachsync-btn");
      assert.equal(await btn.innerText(), "練習メニューに入れる（CoachSync）");
      const box = await btn.boundingBox();
      assert.ok(box && box.height >= 44, "ボタンの高さが44px未満です");
      await btn.scrollIntoViewIfNeeded();
      await btn.click();
      await page.waitForURL("**/CoachSync/**");
      await page.waitForTimeout(300);

      // 確認の画面：同じドリル名、初めに選ばれる班はバッテリー組、#bd= は消えている
      assert.ok(await page.locator("#bd-modal").isVisible(), "確認の画面が出ていません");
      assert.ok((await page.locator("#bd-list").innerText()).includes("両肩ライン確認・壁当てシャドー"));
      // 新しく開いた CoachSync はローテーションだが、ポジション別の班があるので
      // その中から選ばせ、「ポジション別の画面に切りかえて足します」と出る
      assert.ok(await page.locator("#bd-group-wrap").isVisible(), "班の選択が出ていません");
      assert.equal(await page.locator("#bd-group").inputValue(), "0",
        "初めに選ばれる班がバッテリー組ではありません");
      assert.ok((await page.locator("#bd-note").innerText()).includes("ポジション別の画面に切りかえて足します"),
        "切りかえる旨が出ていません");
      assert.ok(!page.url().includes("#bd="), "#bd= が消えていません: " + page.url());
      for (const id of ["#bd-ok", "#bd-cancel"]) {
        const b = await page.locator(id).boundingBox();
        assert.ok(b && b.height >= 44, id + " の高さが44px未満です");
      }

      // 読み込み直後はサンプル（ローテーション）に戻るが、ポジション別の3班は残っている。
      // 上書きせず、バッテリー組の今あるドリルの後ろに足されることを確かめる。
      await page.locator("#bd-ok").click();
      await page.waitForTimeout(200);
      let st = await state(page);
      assert.equal(st.layout, "position", "ポジション別の画面に切りかわっていません");
      assert.equal(st.posGroups.length, 3, "今ある3班が残っていません");
      assert.equal(st.posGroups[0].drills.length, 4, "バッテリー組の今あるドリルが残っていません");
      assert.ok(st.posGroups[1].drills.length > 0 && st.posGroups[2].drills.length > 0,
        "ほかの班のドリルが消えています");
      const e = st.posGroups[0].drills[3];
      assert.equal(e.drillId, "baseballdecode");
      assert.equal(e.customDrillName, "両肩ライン確認・壁当てシャドー");
      assert.equal(e.category, "投手");
      assert.equal(e.armLoad, 2);
      assert.equal(e.staminaLoad, 1);
      assert.equal(e.minutes, 10);
      assert.equal(e.step, 1);
      assert.equal(e.termId, "pit-001");
      assert.ok(e.coachFocus.length > 0, "goal が coachFocus に入っていません");
      assert.equal(e.coachNg, "");
      assert.equal(e.buddyWatch, "");
      assert.equal(e.buddyVoice, "");

      // 再読み込みしても2回入らない（#bd= は消えている）
      await page.reload();
      await page.waitForTimeout(300);
      assert.ok(!(await page.locator("#bd-modal").isVisible()), "再読み込みで確認の画面がまた出ています");

      // 保存して読み直しても残る
      await page.evaluate(() => { setLayout("position"); });
      await page.waitForTimeout(100);
      // 再読み込み後はサンプルに戻るので、保存→読み込みの往復は同じ画面で行う
      await page.goto(origin + "/CoachSync/" + bdHash([item("pit-001", "両肩ライン確認・壁当てシャドー", "投手")]));
      await page.waitForTimeout(300);
      await page.locator("#bd-ok").click();
      await page.waitForTimeout(150);
      await page.evaluate(() => saveCurrentPlan());
      await page.waitForTimeout(100);
      const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("coachsync_saved_plans_v1")));
      const savedBd = saved[0].posGroups.flatMap(g => g.drills).find(e => e.drillId === "baseballdecode");
      assert.ok(savedBd, "保存した中にBaseballDecodeのドリルがありません");
      assert.equal(savedBd.termId, "pit-001");
      await page.evaluate(() => doRestoreSavedPlan(0));
      await page.waitForTimeout(150);
      st = await state(page);
      assert.equal(st.layout, "position");
      assert.ok(st.posGroups.flatMap(g => g.drills)
        .some(e => e.customDrillName === "両肩ライン確認・壁当てシャドー"),
        "読み直した中にドリルが残っていません");
      assert.deepEqual(errors, []);
    } finally { await context.close(); }
  } finally { await browser.close(); server.close(); }
});

// a-2. 見返すカードからまとめて（表示順・最大6件・7件以上の知らせ）
test("BD drills from pinned cards are passed in display order, at most six", async function () {
  const server = await startServer(ROOT);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  try {
    const { context, errors } = await openContext(browser, { origin });
    const page = await context.newPage();
    try {
      await page.addInitScript(() => {
        localStorage.setItem("baseballdecode-pinned",
          JSON.stringify(["bat-002", "bat-001", "pit-001", "fld-001", "run-001", "pos-001", "tac-001"]));
      });
      await page.goto(origin + "/BaseballDecode/");
      await page.waitForTimeout(300);
      await page.locator("#tab-pinned").click();
      await page.waitForTimeout(100);
      const btn = page.locator("#pinned-coachsync-btn");
      assert.equal(await btn.innerText(), "見返すカードのドリルを練習メニューに入れる");
      const box = await btn.boundingBox();
      assert.ok(box && box.height >= 44, "ボタンの高さが44px未満です");
      await btn.click();
      // 7件あるので「先頭の6件を入れます」と知らせてから開く
      await page.waitForTimeout(200);
      assert.ok((await page.locator("#toast-message").innerText()).includes("先頭の6件を入れます"),
        "7件以上の知らせが出ていません");
      await page.waitForURL("**/CoachSync/**", { timeout: 5000 });
      await page.waitForTimeout(300);
      const listText = await page.locator("#bd-list").innerText();
      // 表示の順（WORDS_DATA の順）で先頭6件。7件目（tac-001）は入らない
      const names = ["前足クローズ・ステップ素振り", "両肩ライン確認・壁当てシャドー"];
      for (const n of names) assert.ok(listText.includes(n), n + " が確認画面にありません");
      assert.ok(listText.indexOf("前足クローズ") < listText.indexOf("両肩ライン"),
        "表示の順になっていません");
      assert.equal(await page.locator("#bd-list li").count(), 6, "6件になっていません");
      // ローテーションの画面だがポジション別の班があるので、切りかえる旨が出る
      assert.ok((await page.locator("#bd-note").innerText()).includes("ポジション別の画面に切りかえて足します"));
      await page.locator("#bd-ok").click();
      await page.waitForTimeout(150);
      const st = await state(page);
      // 今ある3班は上書きされず、1つ目の班（今あるドリル3件）に入りきる分だけ入る
      assert.equal(st.layout, "position");
      assert.equal(st.posGroups.length, 3, "今ある3班が残っていません");
      assert.equal(st.posGroups[0].drills.length, 6);
      assert.equal(st.posGroups[0].drills.filter(e => e.drillId === "baseballdecode").length, 3);
      assert.ok((await page.locator("#toast-container").innerText())
        .includes("班がいっぱいのため、3件は入れませんでした"));
      assert.deepEqual(errors, []);
    } finally { await context.close(); }
  } finally { await browser.close(); server.close(); }
});

// a-3. 班がある場合の初めに選ばれる班（投手・捕手／内野／外野／それ以外）
test("BD initial group follows the category", async function () {
  const server = await startServer(ROOT);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  try {
    const scenes = [
      { cat: "投手", want: "0" }, { cat: "捕手", want: "0" },
      { cat: "内野", want: "1" }, { cat: "外野", want: "2" },
      { cat: "打者", want: "0" }
    ];
    for (const scene of scenes) {
      const { context, errors } = await openContext(browser, { origin });
      const page = await context.newPage();
      try {
        await page.goto(origin + "/CoachSync/");
        await page.waitForTimeout(200);
        await setPositionLayout(page);
        await page.evaluate((hash) => { location.hash = hash; },
          bdHash([item("pit-001", "テストドリル", scene.cat)]));
        await page.waitForTimeout(300);
        assert.ok(await page.locator("#bd-modal").isVisible(), scene.cat + "：確認画面が出ていません");
        assert.equal(await page.locator("#bd-group").inputValue(), scene.want,
          scene.cat + "：初めに選ばれる班が違います");
        // 選んだ班を変えて足せること
        await page.locator("#bd-group").selectOption("2");
        await page.locator("#bd-ok").click();
        await page.waitForTimeout(150);
        const st = await state(page);
        assert.ok(st.posGroups[2].drills.some(e => e.drillId === "baseballdecode"),
          scene.cat + "：選んだ班に入っていません");
        assert.deepEqual(errors, []);
      } finally { await context.close(); }
    }
  } finally { await browser.close(); server.close(); }
});

// b. 負担「中」の計算・表示、印刷・共有文・AI相談、「BaseballDecodeより」リンク
test("BD pitcher drill counts as medium load in display, print, share and AI text", async function () {
  const server = await startServer(ROOT);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  try {
    const { context, errors } = await openContext(browser, { origin, dark: true });
    const page = await context.newPage();
    try {
      await page.goto(origin + "/CoachSync/");
      await page.waitForTimeout(200);
      await setPositionLayout(page);
      await page.evaluate((hash) => { location.hash = hash; },
        bdHash([item("pit-001", "両肩ライン確認・壁当てシャドー", "投手", "肘が下がらない")]));
      await page.waitForTimeout(300);
      await page.locator("#bd-ok").click();
      await page.waitForTimeout(200);

      // 表示：BaseballDecodeよりリンクと肩肘負荷●●○、注意の文
      const link = page.locator('#pos-board a.cs-bd-src[href="/BaseballDecode/#pit-001"]');
      assert.equal(await link.count(), 1, "BaseballDecodeよりリンクがありません");
      assert.equal(await link.innerText(), "BaseballDecodeより");
      assert.equal(await link.getAttribute("target"), "_blank");
      assert.equal(await link.getAttribute("rel"), "noopener");
      const board = await page.locator("#pos-board").innerText();
      assert.ok(board.includes("肩肘負荷 ●●○"), "負担の表示が中になっていません");
      assert.ok(board.includes("肩やひじに痛み・違和感がある選手は、投げさせないでください"),
        "肩やひじの注意の文が出ていません");
      // 負荷の計算に入る（バッテリー組は既存3件＋BD1件）
      const balance = await page.locator("#balance-checker").innerText();
      assert.ok(/肩肘負荷: \d+ \//.test(balance), "負荷の合計が出ていません");

      // 印刷（A4）と共有の文とAI相談にドリル名が出る
      const texts = await page.evaluate(() => {
        openBriefingModal();
        const print = document.getElementById("briefing-sheet").innerText;
        closeBriefingModal();
        return { print, line: posLineText(), ai: buildAiQuestion() };
      });
      assert.ok(texts.print.includes("両肩ライン確認・壁当てシャドー"), "印刷にドリル名がありません");
      assert.ok(texts.print.includes("BaseballDecodeより"), "印刷にBaseballDecodeよりがありません");
      assert.ok(texts.line.includes("両肩ライン確認・壁当てシャドー"), "共有の文にドリル名がありません");
      assert.ok(texts.ai.includes("BaseballDecodeの練習：両肩ライン確認・壁当てシャドー（肩・ひじの負担：中）"),
        "AI相談の質問文の形が違います");
      assert.ok(texts.ai.includes("肩やひじに痛み・違和感がある選手は"), "AI相談に肩やひじの注意がありません");
      assert.deepEqual(errors, []);
    } finally { await context.close(); }
  } finally { await browser.close(); server.close(); }
});

// c. 班がいっぱい／班がない／足さない／壊れた #bd=
test("BD edge cases: full group, no group, decline, broken hash", async function () {
  const server = await startServer(ROOT);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  try {
    // 班がいっぱい（6件ある班に2件 → 入らず知らせる）
    {
      const { context, errors } = await openContext(browser, { origin });
      const page = await context.newPage();
      try {
        await page.goto(origin + "/CoachSync/");
        await page.waitForTimeout(200);
        await setPositionLayout(page);
        await page.evaluate(() => {
          const g = appState.posGroups[0];
          while (g.drills.length < 6) g.drills.push(createDrillEntry("tee_batting_center", 1, 10));
          renderAll();
        });
        await page.evaluate((hash) => { location.hash = hash; },
          bdHash([item("pit-001", "ドリルA", "投手"), item("pit-002", "ドリルB", "投手")]));
        await page.waitForTimeout(300);
        await page.locator("#bd-ok").click();
        await page.waitForTimeout(200);
        const toast = await page.locator("#toast-container").innerText();
        assert.ok(toast.includes("班がいっぱいのため、2件は入れませんでした"),
          "入りきらない知らせが出ていません: " + toast);
        const st = await state(page);
        assert.equal(st.posGroups[0].drills.length, 6);
        assert.ok(!st.posGroups[0].drills.some(e => e.drillId === "baseballdecode"));
        assert.deepEqual(errors, []);
      } finally { await context.close(); }
    }
    // 一部だけ入る（5件ある班に2件 → 1件入って1件知らせる）
    {
      const { context, errors } = await openContext(browser, { origin });
      const page = await context.newPage();
      try {
        await page.goto(origin + "/CoachSync/");
        await page.waitForTimeout(200);
        await setPositionLayout(page);
        await page.evaluate(() => {
          const g = appState.posGroups[0];
          while (g.drills.length < 5) g.drills.push(createDrillEntry("tee_batting_center", 1, 10));
          renderAll();
        });
        await page.evaluate((hash) => { location.hash = hash; },
          bdHash([item("pit-001", "ドリルA", "投手"), item("pit-002", "ドリルB", "投手")]));
        await page.waitForTimeout(300);
        await page.locator("#bd-ok").click();
        await page.waitForTimeout(200);
        assert.ok((await page.locator("#toast-container").innerText())
          .includes("班がいっぱいのため、1件は入れませんでした"));
        const st = await state(page);
        assert.equal(st.posGroups[0].drills.filter(e => e.drillId === "baseballdecode").length, 1);
        assert.deepEqual(errors, []);
      } finally { await context.close(); }
    }
    // 足さない（Escでも同じ）
    {
      const { context, errors } = await openContext(browser, { origin });
      const page = await context.newPage();
      try {
        await page.goto(origin + "/CoachSync/" + bdHash([item("bat-001", "素振り", "打者")]));
        await page.waitForTimeout(300);
        assert.ok(await page.locator("#bd-modal").isVisible());
        await page.locator("#bd-cancel").click();
        await page.waitForTimeout(150);
        assert.ok(!(await page.locator("#bd-modal").isVisible()));
        let st = await state(page);
        assert.equal(st.layout, "rotation", "足さないのに方式が変わっています");
        await page.evaluate((hash) => { location.hash = hash; },
          bdHash([item("bat-001", "素振り", "打者")]));
        await page.waitForTimeout(300);
        await page.keyboard.press("Escape");
        await page.waitForTimeout(150);
        assert.ok(!(await page.locator("#bd-modal").isVisible()), "Escで閉じていません");
        st = await state(page);
        assert.equal(st.layout, "rotation");
        assert.deepEqual(errors, []);
      } finally { await context.close(); }
    }
    // 壊れた #bd= はエラーなく捨てる。<script> は文字として出る
    const broken = [
      "#bd=" + encodeURIComponent("これはJSONではない"),
      bdHash([item("pit-001", "ドリル", "投手")], 2),
      "#bd=" + encodeURIComponent(JSON.stringify({ v: 1, items: "配列ではない" })),
      bdHash([item("pit-001", "あ".repeat(61), "投手")]),
      bdHash([item("pit-001", "ドリル", "投手", "あ".repeat(301))]),
      bdHash([item("PIT001", "ドリル", "投手")]),
      bdHash([item("", "ドリル", "投手")]),
      bdHash([item("pit-001", "", "投手")])
    ];
    for (const hash of broken) {
      const { context, errors } = await openContext(browser, { origin });
      const page = await context.newPage();
      try {
        await page.goto(origin + "/CoachSync/" + hash);
        await page.waitForTimeout(250);
        assert.ok(!(await page.locator("#bd-modal").isVisible()),
          "壊れた #bd= で確認画面が出ています: " + hash.slice(0, 40));
        assert.ok(!page.url().includes("#bd="), "#bd= が消えていません");
        assert.deepEqual(errors, []);
      } finally { await context.close(); }
    }
    {
      const { context, errors } = await openContext(browser, { origin });
      const page = await context.newPage();
      try {
        await page.goto(origin + "/CoachSync/" +
          bdHash([item("pit-001", "<script>alert(1)</script>", "投手", "<b>目標</b>")]));
        await page.waitForTimeout(300);
        assert.ok(await page.locator("#bd-modal").isVisible());
        const list = page.locator("#bd-list");
        assert.ok((await list.innerText()).includes("<script>alert(1)</script>"),
          "文字がそのまま文字として出ていません");
        assert.equal(await list.locator("script").count(), 0, "script要素が作られています");
        await page.locator("#bd-ok").click();
        await page.waitForTimeout(200);
        const board = await page.locator("#pos-board").innerText();
        assert.ok(board.includes("<script>alert(1)</script>"), "表示で文字として出ていません");
        assert.equal(await page.locator("#pos-board script").count(), 0);
        assert.deepEqual(errors, []);
      } finally { await context.close(); }
    }
  } finally { await browser.close(); server.close(); }
});

// e. 今ある班を上書きしない（レベル別・ローテーションから足しても残る／レベル別の班にも足せる）
test("BD drills never overwrite existing groups", async function () {
  const server = await startServer(ROOT);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  try {
    // ポジション別で3班・ドリルありの計画を作る（班名とドリル名を目印にする）
    async function makePlan(page) {
      await page.goto(origin + "/CoachSync/");
      await page.waitForTimeout(200);
      await setPositionLayout(page);
      await page.evaluate(() => {
        appState.posGroups.forEach((g, i) => {
          g.name = "ポ班" + (i + 1);
          g.drills = [createDrillEntry("tee_batting_center", 1, 10)];
          g.drills[0].customDrillName = "ポ班" + (i + 1) + "のドリル";
        });
        appState.levelGroups.forEach((g, i) => { g.name = "レ班" + (i + 1); });
        renderAll();
      });
      return state(page);
    }
    // レベル別に切りかえてから足す：レベル別の班に足せて、ポジション別の3班はそのまま
    {
      const { context, errors } = await openContext(browser, { origin, dark: true });
      const page = await context.newPage();
      try {
        const before = await makePlan(page);
        await page.evaluate(() => setLayout("level"));
        await page.waitForTimeout(100);
        await page.evaluate((hash) => { location.hash = hash; },
          bdHash([item("pit-001", "レベルへ足すドリル", "投手", "目標", { fit: "battery", arm: 2 })]));
        await page.waitForTimeout(300);
        assert.ok(await page.locator("#bd-modal").isVisible(), "確認画面が出ていません");
        const options = await page.locator("#bd-group option").allInnerTexts();
        assert.ok(options.every(t => t.startsWith("レ班")), "候補がレベル別の班になっていません: " + options);
        assert.ok(!(await page.locator("#bd-note").innerText()).includes("切りかえて"),
          "レベル別の画面なのに切りかえる旨が出ています");
        await page.locator("#bd-group").selectOption("1");
        await page.locator("#bd-ok").click();
        await page.waitForTimeout(200);
        const st = await state(page);
        assert.equal(st.layout, "level", "レベル別の画面のままになっていません");
        assert.deepEqual(st.posGroups, before.posGroups, "ポジション別の3班とドリルが変わっています");
        assert.ok(st.levelGroups[1].drills.some(e => e.customDrillName === "レベルへ足すドリル"),
          "レベル別の選んだ班に入っていません");
        assert.deepEqual(errors, []);
      } finally { await context.close(); }
    }
    // ローテーションに切りかえてから足す：posGroups から選ばせ、切りかえる旨を出して足す
    {
      const { context, errors } = await openContext(browser, { origin, dark: true });
      const page = await context.newPage();
      try {
        const before = await makePlan(page);
        await page.evaluate(() => setLayout("rotation"));
        await page.waitForTimeout(100);
        await page.evaluate((hash) => { location.hash = hash; },
          bdHash([item("pit-001", "ローテから足すドリル", "投手", "目標", { fit: "battery", arm: 2 })]));
        await page.waitForTimeout(300);
        assert.ok(await page.locator("#bd-modal").isVisible(), "確認画面が出ていません");
        assert.ok((await page.locator("#bd-note").innerText()).includes("ポジション別の画面に切りかえて足します"),
          "切りかえる旨が出ていません");
        const options = await page.locator("#bd-group option").allInnerTexts();
        assert.deepEqual(options.map(t => t.split("（")[0]), ["ポ班1", "ポ班2", "ポ班3"],
          "候補がポジション別の班になっていません");
        assert.equal(await page.locator("#bd-group").inputValue(), "0",
          "初めに選ばれる班がバッテリーに向く班ではありません");
        const noteBox = await page.locator("#bd-note").boundingBox();
        assert.ok(noteBox && noteBox.width <= 375, "確認画面が375pxからはみ出しています");
        await page.locator("#bd-ok").click();
        await page.waitForTimeout(200);
        const st = await state(page);
        assert.equal(st.layout, "position", "ポジション別の画面に切りかわっていません");
        assert.equal(st.posGroups.length, 3, "3班が残っていません");
        assert.deepEqual(st.posGroups[1], before.posGroups[1], "ポ班2が変わっています");
        assert.deepEqual(st.posGroups[2], before.posGroups[2], "ポ班3が変わっています");
        assert.deepEqual(st.posGroups[0].drills[0], before.posGroups[0].drills[0],
          "ポ班1の今あるドリルが変わっています");
        assert.ok(st.posGroups[0].drills.some(e => e.customDrillName === "ローテから足すドリル"),
          "選んだ班に入っていません");
        assert.deepEqual(st.levelGroups, before.levelGroups, "レベル別の班が変わっています");
        assert.deepEqual(errors, []);
      } finally { await context.close(); }
    }
    // posGroups が空のときだけ班を1つ作る（レベル別の班は残る）
    {
      const { context, errors } = await openContext(browser, { origin });
      const page = await context.newPage();
      try {
        const before = await makePlan(page);
        await page.evaluate(() => { appState.posGroups.length = 0; setLayout("rotation"); });
        await page.waitForTimeout(100);
        await page.evaluate((hash) => { location.hash = hash; },
          bdHash([item("fld-007", "捕手の送球ドリル", "守備", "目標", { fit: "battery", arm: 2 })]));
        await page.waitForTimeout(300);
        assert.ok(!(await page.locator("#bd-group-wrap").isVisible()), "班がないのに選択が出ています");
        assert.ok((await page.locator("#bd-note").innerText()).includes("班を1つ作って"));
        await page.locator("#bd-ok").click();
        await page.waitForTimeout(200);
        const st = await state(page);
        assert.equal(st.layout, "position");
        assert.equal(st.posGroups.length, 1, "班が1つ作られていません");
        assert.equal(st.posGroups[0].name, "バッテリー組");
        assert.equal(st.posGroups[0].fit, "battery");
        assert.equal(st.posGroups[0].drills[0].armLoad, 2);
        assert.deepEqual(st.levelGroups, before.levelGroups, "レベル別の班が変わっています");
        assert.deepEqual(errors, []);
      } finally { await context.close(); }
    }
  } finally { await browser.close(); server.close(); }
});

// f. 向いている組と肩・ひじの負担を BaseballDecode から送る（fit・arm）
test("BD fit and arm are sent from BaseballDecode and used by CoachSync", async function () {
  const server = await startServer(ROOT);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  try {
    // BaseballDecode が送る fit・arm（roles とドリル名・手順から決まる）
    {
      const { context, errors } = await openContext(browser, { origin });
      const page = await context.newPage();
      try {
        await page.goto(origin + "/BaseballDecode/");
        await page.waitForTimeout(300);
        const sent = await page.evaluate(() => {
          const pick = (id) => {
            const it = coachSyncItem(WORDS_DATA.find(w => w.id === id));
            return { fit: it.fit, arm: it.arm };
          };
          return { fld007: pick("fld-007"), fld006: pick("fld-006"), tac009: pick("tac-009"),
            tac005: pick("tac-005"), fld004: pick("fld-004"), fld010: pick("fld-010"),
            bat001: pick("bat-001") };
        });
        // fld-007 捕手の二塁送球：roles は捕手・投手 → battery、負担は中
        assert.deepEqual(sent.fld007, { fit: "battery", arm: 2 });
        // 中継（fld-006・tac-009）と牽制（tac-005）：役割が複数にまたがる → all、負担は中
        assert.deepEqual(sent.fld006, { fit: "all", arm: 2 });
        assert.deepEqual(sent.tac009, { fit: "all", arm: 2 });
        assert.deepEqual(sent.tac005, { fit: "all", arm: 2 });
        // fld-004 内野だけ・手順に送球 → infield、負担は中
        assert.deepEqual(sent.fld004, { fit: "infield", arm: 2 });
        // fld-010 捕手だけ（フレーミング）→ battery、roles に捕手があるので負担は中
        assert.deepEqual(sent.fld010, { fit: "battery", arm: 2 });
        // bat-001 打者 → all、負担は低
        assert.deepEqual(sent.bat001, { fit: "all", arm: 1 });
        assert.deepEqual(errors, []);
      } finally { await context.close(); }
    }
    // カード詳細のボタンから実際に送る：fld-007 はバッテリー組に負担「中」で入る
    for (const scene of [
      { id: "fld-007", name: "膝つけブロッキング＆2ステップ二塁送球" },
      { id: "fld-006", name: "3人1組「カット！・スルー！」声出し中継ドリル" },
      { id: "tac-005", name: "ピッチャー・ファースト・セカンド「牽制サイン＆ベース入り」実戦練習" }
    ]) {
      const { context, errors } = await openContext(browser, { origin, dark: true });
      const page = await context.newPage();
      try {
        await page.goto(origin + "/BaseballDecode/#" + scene.id);
        await page.waitForTimeout(300);
        await page.locator("#modal-coachsync-btn").scrollIntoViewIfNeeded();
        await page.locator("#modal-coachsync-btn").click();
        await page.waitForURL("**/CoachSync/**");
        await page.waitForTimeout(300);
        assert.ok((await page.locator("#bd-list").innerText()).includes(scene.name),
          scene.id + "：確認画面にドリル名がありません");
        // fld-007 は battery、中継・牽制は all（どちらも初めは1つ目のバッテリー組）
        assert.equal(await page.locator("#bd-group").inputValue(), "0",
          scene.id + "：初めに選ばれる班が違います");
        await page.locator("#bd-ok").click();
        await page.waitForTimeout(200);
        const st = await state(page);
        assert.equal(st.posGroups.length, 3, scene.id + "：今ある班が残っていません");
        const e = st.posGroups[0].drills.find(x => x.termId === scene.id);
        assert.ok(e, scene.id + "：バッテリー組に入っていません");
        assert.equal(e.armLoad, 2, scene.id + "：負担が中になっていません");
        assert.ok((await page.locator("#pos-board").innerText()).includes("肩肘負荷 ●●○"),
          scene.id + "：負担の表示が中になっていません");
        assert.deepEqual(errors, []);
      } finally { await context.close(); }
    }
    // CoachSync：fit・arm が正しい値ならそれを使い、ない・正しくないときはカテゴリ判定に戻る
    const scenes = [
      // cat は守備（カテゴリ判定なら1つ目・負担低）だが fit・arm を使う
      { extra: { fit: "infield", arm: 2 }, cat: "守備", wantGroup: "1", wantArm: 2 },
      // cat は投手（カテゴリ判定ならバッテリー・負担中）だが fit・arm を使う
      { extra: { fit: "outfield", arm: 1 }, cat: "投手", wantGroup: "2", wantArm: 1 },
      // fit が all なら1つ目の班（カテゴリには戻らない）
      { extra: { fit: "all", arm: 2 }, cat: "投手", wantGroup: "0", wantArm: 2 },
      // 古いリンク（fit・arm なし）はカテゴリ判定
      { extra: {}, cat: "投手", wantGroup: "0", wantArm: 2 },
      { extra: {}, cat: "守備", wantGroup: "0", wantArm: 1 },
      // 正しくない fit・arm はカテゴリ判定に戻る
      { extra: { fit: "battery2", arm: 3 }, cat: "内野", wantGroup: "1", wantArm: 1 },
      { extra: { fit: 2, arm: "2" }, cat: "捕手", wantGroup: "0", wantArm: 2 }
    ];
    for (const scene of scenes) {
      const { context, errors } = await openContext(browser, { origin });
      const page = await context.newPage();
      try {
        await page.goto(origin + "/CoachSync/");
        await page.waitForTimeout(200);
        await setPositionLayout(page);
        await page.evaluate((hash) => { location.hash = hash; },
          bdHash([item("fld-007", "判定ドリル", scene.cat, "目標", scene.extra)]));
        await page.waitForTimeout(300);
        assert.equal(await page.locator("#bd-group").inputValue(), scene.wantGroup,
          JSON.stringify(scene) + "：初めに選ばれる班が違います");
        await page.locator("#bd-ok").click();
        await page.waitForTimeout(150);
        const st = await state(page);
        const e = st.posGroups[Number(scene.wantGroup)].drills.find(x => x.drillId === "baseballdecode");
        assert.ok(e, JSON.stringify(scene) + "：選ばれた班に入っていません");
        assert.equal(e.armLoad, scene.wantArm, JSON.stringify(scene) + "：負担が違います");
        assert.deepEqual(errors, []);
      } finally { await context.close(); }
    }
  } finally { await browser.close(); server.close(); }
});

// e. 英語版・スペイン語版：BaseballDecode のその言語版から、同じ言語の CoachSync へ渡す。
//    向く組と負担は日本語版と同じ値（言語によらず日本語の語のデータから決める）。名前・カテゴリ・goal はその言語
test("BD English sends drills to CoachSync English with the same fit and arm as Japanese", async function () {
  const server = await startServer(ROOT);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  try {
    const collect = async (path) => {
      const { context, errors } = await openContext(browser, { origin });
      const page = await context.newPage();
      try {
        await page.goto(origin + path);
        await page.waitForTimeout(300);
        const r = await page.evaluate(() => ({
          items: Object.fromEntries(WORDS_DATA.filter(w => w.drill && w.drill.name).map(w => [w.id, coachSyncItem(w)])),
          hidden: document.getElementById("modal-coachsync-btn").classList.contains("hidden")
            && document.getElementById("pinned-coachsync-btn").classList.contains("hidden")
        }));
        assert.deepEqual(errors, []);
        return r;
      } finally { await context.close(); }
    };
    const ja = await collect("/BaseballDecode/");
    const en = await collect("/BaseballDecode/en/");
    const es = await collect("/BaseballDecode/es/");
    assert.equal(ja.hidden, false);
    assert.equal(en.hidden, false, "英語版にボタンが出ていません");
    assert.equal(es.hidden, false, "スペイン語版にボタンが出ていません");
    for (const [name, L] of [["英語版", en], ["スペイン語版", es]]) {
      for (const id of Object.keys(L.items)) {
        assert.ok(ja.items[id], name + " " + id + "：日本語版にない");
        assert.equal(L.items[id].fit, ja.items[id].fit, name + " " + id + "：向く組が日本語版とちがう");
        assert.equal(L.items[id].arm, ja.items[id].arm, name + " " + id + "：負担が日本語版とちがう");
        assert.doesNotMatch(L.items[id].name + L.items[id].cat + L.items[id].goal, /[\u3040-\u30ff\u3400-\u9fff]/, name + " " + id + "：日本語の字");
        assert.ok(L.items[id].name.length <= 60 && L.items[id].goal.length <= 300, name + " " + id + "：長さ");
      }
    }
    const ids = Object.keys(en.items);
    assert.ok(ids.length >= 50, "英語版のドリル：" + ids.length);
    assert.equal(Object.keys(es.items).length, ids.length, "スペイン語版のドリルの数");
    assert.equal(en.items["tac-005"].name, "Pitcher, first baseman, second baseman: pickoff sign and…");
    for (const id of ids) {
      assert.ok(ja.items[id], id + "：日本語版にない");
      assert.equal(en.items[id].fit, ja.items[id].fit, id + "：向く組が日本語版とちがう");
      assert.equal(en.items[id].arm, ja.items[id].arm, id + "：負担が日本語版とちがう");
      assert.doesNotMatch(en.items[id].name + en.items[id].cat + en.items[id].goal, /[\u3040-\u30ff\u3400-\u9fff]/, id + "：日本語の字");
      assert.ok(en.items[id].name.length <= 60 && en.items[id].goal.length <= 300);
      // 60字をこえる英語のドリル名は、語の途中で切らずに「…」を付ける
      if (en.items[id].name.endsWith("…")) assert.match(en.items[id].name, /[A-Za-z0-9)]…$/, id + "：切り方 " + en.items[id].name);
    }

    // カード詳細のボタンから実際に送る：英語の CoachSync に、負担「中」で、知らせなしで入る
    const { context, errors } = await openContext(browser, { origin });
    const page = await context.newPage();
    try {
      await page.goto(origin + "/BaseballDecode/en/#fld-007");
      await page.waitForTimeout(300);
      await page.locator("#modal-coachsync-btn").scrollIntoViewIfNeeded();
      await page.locator("#modal-coachsync-btn").click();
      await page.waitForURL("**/CoachSync/en/**");
      await page.waitForTimeout(300);
      assert.ok((await page.locator("#bd-list").innerText()).includes(en.items["fld-007"].name), "確認画面に英語のドリル名がありません");
      assert.equal(await page.locator("#bd-group").inputValue(), "0");
      await page.locator("#bd-ok").click();
      await page.waitForTimeout(200);
      const st = await state(page);
      const e = st.posGroups[0].drills.find(x => x.termId === "fld-007");
      assert.ok(e, "バッテリー組に入っていません");
      assert.equal(e.armLoad, 2);
      assert.equal(e.category, en.items["fld-007"].cat);
      assert.equal(await page.evaluate(() => bdSkippedNoCode), 0, "コードのないドリルとして捨てられた");
      assert.equal(await page.evaluate(() => localStorage.getItem("coachsync_saved_plans_v1")), null, "日本語版の保存に触れない");
      assert.deepEqual(errors, []);
    } finally { await context.close(); }
  } finally { await browser.close(); server.close(); }
});

// e2. スペイン語版のカード詳細のボタンから、CoachSync のスペイン語版へ渡す
test("BD Spanish sends drills to CoachSync Spanish", async function () {
  const server = await startServer(ROOT);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  try {
    const { context, errors } = await openContext(browser, { origin });
    const page = await context.newPage();
    try {
      await page.goto(origin + "/BaseballDecode/es/#fld-007");
      await page.waitForTimeout(300);
      const name = await page.evaluate(() => coachSyncItem(WORDS_DATA.find(w => w.id === "fld-007")).name);
      await page.locator("#modal-coachsync-btn").scrollIntoViewIfNeeded();
      await page.locator("#modal-coachsync-btn").click();
      await page.waitForURL("**/CoachSync/es/**");
      await page.waitForTimeout(300);
      assert.ok((await page.locator("#bd-list").innerText()).includes(name), "確認画面にスペイン語のドリル名がありません");
      await page.locator("#bd-ok").click();
      await page.waitForTimeout(200);
      const st = await state(page);
      const e = st.posGroups[0].drills.find(x => x.termId === "fld-007");
      assert.ok(e, "バッテリー組に入っていません");
      assert.equal(e.armLoad, 2);
      assert.equal(await page.evaluate(() => bdSkippedNoCode), 0, "コードのないドリルとして捨てられた");
      assert.deepEqual(errors, []);
    } finally { await context.close(); }
  } finally { await browser.close(); server.close(); }
});

// f. langs.js が読めないとき：app.js の予備の一覧でも、日本語版・英語版はボタンを出し、同じ言語の CoachSync へ渡す
test("BD CoachSync button works with the fallback language list when langs.js fails", async function () {
  const server = await startServer(ROOT);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  try {
    for (const [path, dest] of [["/BaseballDecode/", "/CoachSync/"], ["/BaseballDecode/en/", "/CoachSync/en/"]]) {
      const { context } = await openContext(browser, { origin });
      await context.route(/\/BaseballDecode\/langs\.js$/, route => route.abort());
      const page = await context.newPage();
      try {
        await page.goto(origin + path + "#fld-007");
        await page.waitForTimeout(300);
        assert.equal(await page.evaluate(() => Array.isArray(window.BD_LANGS)), false, path + "：langs.js が止まっていない");
        assert.equal(await page.locator("#modal-coachsync-btn").isVisible(), true, path + "：ボタンが出ていません");
        assert.equal(await page.evaluate(() => document.getElementById("pinned-coachsync-btn").classList.contains("hidden")), false, path + "：見返すカードのボタンが出ていません");
        await page.locator("#modal-coachsync-btn").scrollIntoViewIfNeeded();
        await page.locator("#modal-coachsync-btn").click();
        await page.waitForURL(u => new URL(u).pathname === dest);
        assert.equal(new URL(page.url()).pathname, dest, path + "：送り先");
      } finally { await context.close(); }
    }
  } finally { await browser.close(); server.close(); }
});

// d. 今までの保存データとサンプル6つが、読みこんだ結果変わらない
// （main と並べた比較は手元で実施。ここでは代表例の期待値を固定して守る）
test("existing saved plans and samples load unchanged", async function () {
  const server = await startServer(ROOT);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  try {
    const { context, errors } = await openContext(browser, { origin });
    const page = await context.newPage();
    try {
      await page.goto(origin + "/CoachSync/");
      await page.waitForTimeout(250);
      const samples = await page.evaluate(() => SAMPLES.map(s => {
        applySample(s.id, true);
        const st = JSON.parse(JSON.stringify(appState));
        delete st.id; delete st.practiceDate;
        return { id: s.id, layout: st.layout,
          menu: (st.layout === "rotation" ? st.stations : (st.layout === "level" ? st.levelGroups : st.posGroups)
            .flatMap(g => g.drills)).map(e => e.customDrillName),
          state: st };
      }));
      assert.equal(samples.length, 6);
      assert.deepEqual(samples.map(s => s.layout),
        ["rotation", "rotation", "rotation", "rotation", "position", "rotation"]);
      assert.ok(samples.every(s => s.menu.length > 0 && s.menu.every(n => typeof n === "string" && n)));
      assert.ok(samples.every(s => !JSON.stringify(s.state).includes("baseballdecode")));

      // 前の版の保存データ（組み方・前後の項目がない）を読む
      const restored = await page.evaluate(() => {
        const old = {
          id: "plan_old", practiceDate: "2026-12-01", startTime: "09:30", totalMinutes: 45,
          stationCount: 3, overallTheme: "前の版のテーマ",
          stations: [
            createStationFromDrill(0, "grounder_transfer", 2, "田中コーチ", "infield_diamond"),
            createStationFromDrill(1, "tee_batting_center", 1, "佐藤コーチ", "backstop_net"),
            createStationFromDrill(2, "lead_steal_reaction", 2, "鈴木コーチ", "outfield_right")
          ],
          groupMembers: "A班：たろう", reflectionNote: "", rating: ""
        };
        localStorage.setItem("coachsync_saved_plans_v1", JSON.stringify([old]));
        doRestoreSavedPlan(0);
        const st = JSON.parse(JSON.stringify(appState));
        return { layout: st.layout, theme: st.overallTheme,
          names: st.stations.map(s => s.customDrillName),
          pre: st.preDrills, gatherBefore: st.gatherBefore };
      });
      assert.equal(restored.layout, "rotation");
      assert.equal(restored.theme, "前の版のテーマ");
      assert.equal(restored.names.length, 3);
      assert.deepEqual(restored.pre, []);
      assert.equal(restored.gatherBefore, 0);
      assert.deepEqual(errors, []);
    } finally { await context.close(); }
  } finally { await browser.close(); server.close(); }
});

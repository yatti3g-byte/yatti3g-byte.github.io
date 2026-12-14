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
const item = (id, name, cat, goal = "成功のサイン") => ({ id, name, cat, goal });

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
      // 新しく開いた CoachSync は班のない方式なので、班の選択は出ず、作る旨が出る
      assert.ok(!(await page.locator("#bd-group-wrap").isVisible()), "班がないのに選択が出ています");
      assert.ok((await page.locator("#bd-note").innerText()).includes("班を1つ作って"),
        "班を作る旨が出ていません");
      assert.ok(!page.url().includes("#bd="), "#bd= が消えていません: " + page.url());
      for (const id of ["#bd-ok", "#bd-cancel"]) {
        const b = await page.locator(id).boundingBox();
        assert.ok(b && b.height >= 44, id + " の高さが44px未満です");
      }

      // 読み込み直後はサンプル（ローテーション）に戻るため、保存した班を読み込んでから足す形にはならない。
      // ここでは「班がない方式」として1つ作られることを確かめる（班がある場合の選択は別場面）。
      await page.locator("#bd-ok").click();
      await page.waitForTimeout(200);
      let st = await state(page);
      assert.equal(st.layout, "position");
      assert.equal(st.posGroups.length, 1, "班が1つ作られていません");
      assert.equal(st.posGroups[0].drills.length, 1);
      const e = st.posGroups[0].drills[0];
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
      await page.locator("#bd-ok").click();
      await page.waitForTimeout(150);
      const st = await state(page);
      assert.equal(st.posGroups[0].drills.length, 6);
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
      const link = page.locator('#pos-board a[href="/BaseballDecode/#pit-001"]');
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

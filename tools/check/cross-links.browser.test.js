// BaseballDecode とほかのアプリの相互リンクの点検。
// 対応表どおりのリンクだけが出ること、リンク先の語・プレーが実在して詳細が開くこと、
// CoachSync の印刷・共有文・AI相談文にリンクが入らないことを確かめる。
import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");

const COACH = {
  grounder_transfer: ["fld-003", "fld-002"],
  relay_play: ["fld-006", "tac-009"],
  tee_batting_center: ["bat-001", "bat-005"],
  continuous_tee: ["bat-003"],
  bunt_control: ["tac-006"],
  quick_throw_accuracy: ["fld-003"],
  lead_steal_reaction: ["run-003", "run-001"],
  baserunning_turn: ["run-002"],
  bullpen_pitch: ["pit-003", "pit-001"],
  catcher_blocking: ["fld-007", "fld-010"],
  pitcher_pickoff_fielding: ["tac-005", "pit-007"],
  ball_around_infield: ["fld-008"],
  rundown: ["run-008", "tac-010"],
  bunt_defense: ["tac-001"],
  cushion_ball: ["tac-009"],
  catcher_throw_second: ["fld-007"],
  first_base_run: ["run-007"],
  catch_ball_basics: ["fld-022", "fld-016"],
  cover_backup: ["pos-007", "fld-008"],
  tagup_advance: ["run-004", "run-011"],
  pitcher_cover_first: ["pos-017"],
  fly_ball_dropstep: []
};
const TAP = {
  "sacrifice-bunt": ["tac-001", "tac-006"],
  "sacrifice-fly": ["run-004"],
  "double-play": ["pos-003", "fld-008"],
  "stolen-base": ["run-003", "tac-002", "tac-017"],
  "wp-vs-pb": ["fld-007"],
  "runner-out-on-base": ["run-008"],
  "rundown-out": ["run-008", "tac-010"],
  "squeeze": ["tac-006", "pos-005"],
  "balk": ["pit-007"],
  "infield-fly": ["tac-018"],
  "dropped-third-strike": ["tac-019"],
  "force-tag-out": ["run-011"],
  "batting-interference": ["tac-020"],
  "runner-interference": ["tac-020"],
  "obstruction": ["tac-020"]
};
const BD_TO_TAP = {
  "tac-001": ["sacrifice-bunt"], "tac-006": ["sacrifice-bunt", "squeeze"],
  "run-004": ["sacrifice-fly"],
  "pos-003": ["double-play"], "fld-008": ["double-play"],
  "run-003": ["stolen-base"], "tac-002": ["stolen-base"], "tac-017": ["stolen-base"],
  "fld-007": ["wp-vs-pb"], "run-008": ["runner-out-on-base", "rundown-out"],
  "tac-010": ["rundown-out"], "pos-005": ["squeeze"], "pit-007": ["balk"],
  "tac-018": ["infield-fly"], "tac-019": ["dropped-third-strike"], "run-011": ["force-tag-out"],
  "tac-020": ["batting-interference", "runner-interference", "obstruction"]
};
const FORM = {
  bat: ["bat-001", "bat-002", "bat-003", "bat-004"],
  pitch: ["pit-001", "pit-002", "pit-003", "pit-004"]
};

async function openPage(browser, origin) {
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
    if (url.startsWith(origin) || url.startsWith("data:") || url.startsWith("blob:")) return route.continue();
    return route.abort();
  });
  return { context, page: await context.newPage(), errors };
}

async function assertHeights(page, selector) {
  const boxes = await page.locator(selector).evaluateAll((els) =>
    els.filter((el) => el.offsetParent !== null).map((el) => el.getBoundingClientRect().height));
  assert.ok(boxes.length > 0, selector + " が見えていません");
  for (const h of boxes) assert.ok(h >= 44, selector + " の高さが44px未満です: " + h);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth);
  assert.ok(overflow <= 375, "横にはみ出しています: " + overflow);
}

test("CoachSync drills link to BaseballDecode terms in the table only", async function () {
  const server = await startServer(ROOT);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  try {
    const { context, page, errors } = await openPage(browser, origin);
    try {
      // 語の名前は BaseballDecode の実物から取る
      await page.goto(origin + "/BaseballDecode/");
      await page.waitForTimeout(300);
      const titles = await page.evaluate(() =>
        Object.fromEntries(WORDS_DATA.map((w) => [w.id, w.title])));

      await page.goto(origin + "/CoachSync/");
      await page.waitForTimeout(300);
      const drillIds = await page.evaluate(() => DRILL_LIBRARY.map((d) => d.id));
      assert.deepEqual([...drillIds].sort(), Object.keys(COACH).sort(),
        "図鑑のドリルと対応表のキーが合いません");

      // ローテーション：全図鑑を1つずつステーションに出して確かめる（22場面）
      const stationLinks = await page.evaluate((ids) => {
        const out = {};
        for (const id of ids) {
          changeStationDrill(0, id);
          const box = document.querySelector("#stations-grid article").querySelector(".cs-cross-links");
          out[id] = box ? {
            label: box.textContent,
            links: [...box.querySelectorAll("a")].map((a) => ({
              href: a.getAttribute("href"), text: a.textContent, target: a.getAttribute("target")
            }))
          } : null;
        }
        return out;
      }, drillIds);
      for (const id of drillIds) {
        const expected = COACH[id];
        if (!expected.length) {
          assert.equal(stationLinks[id], null, id + " にリンクが出ています");
          continue;
        }
        assert.ok(stationLinks[id].label.includes("ポイントをBaseballDecodeで見る"), id);
        assert.deepEqual(stationLinks[id].links, expected.map((termId) => ({
          href: "/BaseballDecode/#" + termId, text: titles[termId], target: null
        })), id);
      }
      await assertHeights(page, "#stations-grid article .cs-cross-links a");

      // 組別（ポジション別）：全図鑑を1つずつ組のドリルにして確かめる（22場面）
      const posLinks = await page.evaluate((ids) => {
        setLayout("position");
        const out = {};
        for (const id of ids) {
          changeGroupDrill(0, 0, id);
          const box = document.querySelector("#pos-board .cs-entry").querySelector(".cs-cross-links");
          out[id] = box ? [...box.querySelectorAll("a")].map((a) => a.getAttribute("href")) : [];
        }
        return out;
      }, drillIds);
      for (const id of drillIds) {
        assert.deepEqual(posLinks[id], COACH[id].map((termId) => "/BaseballDecode/#" + termId),
          "組別 " + id);
      }

      // 印刷（ブリーフィングシート）・共有文・AI相談文にリンクの文字が入らない
      const texts = await page.evaluate(() => {
        openBriefingModal();
        const sheet = document.getElementById("briefing-sheet").innerHTML;
        closeBriefingModal();
        return { sheet, line: posLineText(), ai: buildAiQuestion() };
      });
      for (const [name, text] of Object.entries(texts)) {
        assert.ok(!text.includes("ポイントをBaseballDecodeで見る"), name + " にリンクの見出しが入っています");
        assert.ok(!text.includes("/BaseballDecode/#"), name + " にリンク先が入っています");
      }
      // ローテーションの共有文（コピーされる文）にも入らない
      const copied = await page.evaluate(async () => {
        setLayout("rotation");
        let text = "";
        const orig = copyTextFallback;
        copyTextFallback = (t) => { text = t; };
        try { copyLineText(); } finally { copyTextFallback = orig; }
        return text;
      });
      assert.ok(copied.length > 0, "共有文が取れていません");
      assert.ok(!copied.includes("ポイントをBaseballDecodeで見る"), "共有文にリンクの見出しが入っています");
      assert.ok(!copied.includes("/BaseballDecode/#"), "共有文にリンク先が入っています");
      assert.deepEqual(errors, []);
    } finally { await context.close(); }
  } finally { await browser.close(); server.close(); }
});

test("TapScorebook plays and FormNote link to BaseballDecode terms in the table only", async function () {
  const server = await startServer(ROOT);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  try {
    const { context, page, errors } = await openPage(browser, origin);
    try {
      await page.goto(origin + "/BaseballDecode/");
      await page.waitForTimeout(300);
      const titles = await page.evaluate(() =>
        Object.fromEntries(WORDS_DATA.map((w) => [w.id, w.title])));

      // TapScorebook：全プレーの詳細を開いて確かめる
      await page.goto(origin + "/TapScorebook/");
      await page.waitForTimeout(300);
      const playLinks = await page.evaluate(() => {
        const out = {};
        for (const card of document.querySelectorAll(".play-card")) {
          card.click();
          const box = document.getElementById("modalBdLinksBox");
          out[card.dataset.id] = box.hidden ? null : {
            label: box.textContent,
            links: [...box.querySelectorAll("a")].map((a) => ({
              href: a.getAttribute("href"), text: a.textContent, target: a.getAttribute("target")
            }))
          };
        }
        return out;
      });
      for (const [playId, got] of Object.entries(playLinks)) {
        const expected = TAP[playId] || [];
        if (!expected.length) {
          assert.equal(got, null, playId + " にリンクが出ています");
          continue;
        }
        assert.ok(got.label.includes("関係する言葉（BaseballDecode）"), playId);
        assert.deepEqual(got.links, expected.map((termId) => ({
          href: "/BaseballDecode/#" + termId, text: titles[termId], target: null
        })), playId);
      }
      await page.goto(origin + "/TapScorebook/#sacrifice-bunt");
      await page.waitForTimeout(100);
      await assertHeights(page, "#modalBdLinks a");

      // FormNote（ja）：打撃・投球の選択に合わせて出る
      await page.goto(origin + "/form-note/");
      await page.waitForTimeout(300);
      for (const kind of ["bat", "pitch"]) {
        const got = await page.evaluate((k) => {
          document.querySelector("#snapbox").hidden = false;
          document.querySelector("#aipanel").hidden = false;
          const sel = document.querySelector("#aikind");
          sel.value = k;
          sel.dispatchEvent(new Event("change"));
          const box = document.querySelector("#bdlinks");
          return {
            label: box.textContent,
            links: [...box.querySelectorAll("a")].map((a) => ({
              href: a.getAttribute("href"), text: a.textContent, target: a.getAttribute("target")
            }))
          };
        }, kind);
        assert.ok(got.label.includes("よくある課題（BaseballDecodeで意味と練習を見る）"), kind);
        assert.deepEqual(got.links, FORM[kind].map((termId) => ({
          href: "/BaseballDecode/#" + termId, text: titles[termId], target: null
        })), kind);
      }
      await assertHeights(page, "#bdlinks a");

      // en・es の版は変えていない
      for (const path of ["/form-note-en/", "/form-note-es/"]) {
        await page.goto(origin + path);
        await page.waitForTimeout(200);
        assert.equal(await page.locator("#bdlinks").count(), 0, path + " にリンク欄があります");
      }
      assert.deepEqual(errors, []);
    } finally { await context.close(); }
  } finally { await browser.close(); server.close(); }
});

test("BaseballDecode terms link back only where the table says", async function () {
  const server = await startServer(ROOT);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  try {
    const { context, page, errors } = await openPage(browser, origin);
    try {
      // プレー名は TapScorebook の実物（詳細の見出し）から取る
      await page.goto(origin + "/TapScorebook/");
      await page.waitForTimeout(300);
      const playNames = await page.evaluate(() =>
        Object.fromEntries([...document.querySelectorAll(".play-card")]
          .map((c) => [c.dataset.id, c.querySelector(".card-name").textContent])));

      await page.goto(origin + "/BaseballDecode/");
      await page.waitForTimeout(300);
      // 全語の詳細を開いて確かめる
      const got = await page.evaluate(() => WORDS_DATA.map((w) => {
        openDetailModal(w.id);
        const links = (sel) => [...document.querySelectorAll(sel + " a")].map((a) => ({
          href: a.getAttribute("href"), text: a.textContent, target: a.getAttribute("target")
        }));
        const visible = (id) => !document.getElementById(id).classList.contains("hidden");
        return {
          id: w.id, category: w.category, layer: w.layer,
          dataLinks: (w.links && w.links.tapscorebook) || null,
          tsbLabel: document.getElementById("modal-tapscorebook-links").textContent,
          tsb: visible("modal-tapscorebook-links") ? links("#modal-tapscorebook-links") : [],
          form: visible("modal-formnote-link") ? links("#modal-formnote-link") : [],
          pitch: visible("modal-pitchcount-link") ? links("#modal-pitchcount-link") : [],
          safety: visible("modal-safety")
        };
      }));
      assert.ok(got.length > 0, "語が読み込めていません");
      for (const w of got) {
        const expectedTap = BD_TO_TAP[w.id] || [];
        assert.deepEqual(w.dataLinks, expectedTap.length ? expectedTap : null, w.id + " の links");
        if (expectedTap.length) {
          assert.ok(w.tsbLabel.includes("スコアの書き方（TapScorebook）"), w.id);
        }
        assert.deepEqual(w.tsb, expectedTap.map((playId) => ({
          href: "/TapScorebook/#" + playId, text: playNames[playId], target: null
        })), w.id + " の TapScorebook リンク");
        const expectForm = (w.category === "bat" || w.category === "pit") && w.layer === "L3";
        assert.deepEqual(w.form, expectForm
          ? [{ href: "/form-note/", text: "フォームを撮って比べる（FormNote）", target: null }]
          : [], w.id + " の FormNote リンク");
        assert.deepEqual(w.pitch, w.safety
          ? [{ href: "/PitchCount/", text: "投球数を記録する（PitchCount）", target: null }]
          : [], w.id + " の PitchCount リンク");
      }
      // 悩みの画面の安全の文の下にも PitchCount リンク
      await page.evaluate(() => closeDetailModal());
      // 閉じる操作は積んだ履歴の分だけ戻るため、閉じ終わるまで待つ
      await page.waitForFunction(() => location.hash === ""
        && document.getElementById("detail-modal").classList.contains("hidden"));
      await page.evaluate(() => switchTab("symptom"));
      await page.waitForTimeout(100);
      const symptom = page.locator("#panel-symptom .bd-cross-links a");
      assert.equal(await symptom.count(), 1);
      assert.equal(await symptom.getAttribute("href"), "/PitchCount/");
      assert.equal(await symptom.innerText(), "投球数を記録する（PitchCount）");
      assert.equal(await symptom.getAttribute("target"), null);
      await assertHeights(page, "#panel-symptom .bd-cross-links a");
      // 詳細のリンクの高さ（打者L3で FormNote リンクが出る語）
      await page.evaluate(() => openDetailModal("bat-001"));
      await page.waitForTimeout(100);
      await assertHeights(page, "#modal-formnote-link a");
      assert.deepEqual(errors, []);
    } finally { await context.close(); }
  } finally { await browser.close(); server.close(); }
});

test("link destinations exist and open the term or play detail", async function () {
  const server = await startServer(ROOT);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  try {
    const { context, page, errors } = await openPage(browser, origin);
    try {
      await page.goto(origin + "/BaseballDecode/");
      await page.waitForTimeout(300);
      const titles = await page.evaluate(() =>
        Object.fromEntries(WORDS_DATA.map((w) => [w.id, w.title])));
      await page.goto(origin + "/TapScorebook/");
      await page.waitForTimeout(300);
      const playNames = await page.evaluate(() =>
        Object.fromEntries([...document.querySelectorAll(".play-card")]
          .map((c) => [c.dataset.id, c.querySelector(".card-name").textContent])));

      const termIds = [...new Set([
        ...Object.values(COACH).flat(),
        ...Object.values(TAP).flat(),
        ...Object.values(FORM).flat()
      ])];
      for (const id of termIds) {
        assert.ok(titles[id], "BaseballDecode に語がありません: " + id);
        await page.goto(origin + "/BaseballDecode/#" + id);
        await page.waitForTimeout(150);
        assert.ok(await page.locator("#detail-modal").isVisible(), id + " の詳細が開きません");
        assert.equal(await page.locator("#modal-title").innerText(), "「" + titles[id] + "」", id);
      }
      for (const id of Object.keys(TAP)) {
        assert.ok(playNames[id], "TapScorebook にプレーがありません: " + id);
        await page.goto(origin + "/TapScorebook/#" + id);
        await page.waitForTimeout(150);
        assert.equal(await page.locator("#modalTitle").innerText(), playNames[id], id);
      }
      assert.deepEqual(errors, []);
    } finally { await context.close(); }
  } finally { await browser.close(); server.close(); }
});

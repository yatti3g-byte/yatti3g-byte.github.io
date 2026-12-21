// BaseballDecode 英語版（/BaseballDecode/en/）の確認。
// 訳がある101語だけが出ること、日本語が画面に出ないこと（原語のローマ字かっこ書きを除く）、
// 画面・図の言葉の欠けがないこと、保存が baseballdecode-en- だけに書かれて
// 日本語版の保存が変わらないこと、関連する語が訳のない語へ行かないこと、
// CoachSync・TapScorebook を出さず、PitchCount に (Japanese only) が付き、
// FormNote が英語版へ行くことを確かめる。
import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const EN_IDS = ["bat-001", "bat-002", "bat-003", "bat-004", "bat-005", "bat-006",
  "bat-007", "bat-008", "bat-009", "bat-011", "bat-012", "bat-013", "bat-014",
  "bat-015", "bat-016",
  "pit-001", "pit-002", "pit-003", "pit-004", "pit-005", "pit-006", "pit-007",
  "pit-008", "pit-010", "pit-017", "pit-020", "pit-021", "pit-022",
  "pit-023", "pit-024", "pit-025", "pit-026", "pit-027", "pit-028", "pit-029",
  "pit-030", "pit-031", "pit-032",
  "fld-001", "fld-002", "fld-003", "fld-004", "fld-005", "fld-006", "fld-007",
  "fld-008", "fld-009", "fld-010", "fld-011", "fld-012", "fld-016", "fld-017",
  "fld-018", "fld-019", "fld-020",
  "run-001", "run-002", "run-003", "run-004", "run-005", "run-006", "run-007",
  "run-008", "run-009", "run-010",
  "pos-001", "pos-002", "pos-003", "pos-004", "pos-005", "pos-006", "pos-007",
  "pos-008", "pos-009", "pos-010", "pos-011", "pos-012",
  "pos-013", "pos-014", "pos-015", "pos-016", "pos-017", "pos-018", "pos-019",
  "pos-020", "pos-021", "pos-022",
  "tac-001", "tac-002", "tac-003", "tac-005", "tac-006", "tac-007", "tac-008",
  "tac-009", "tac-010", "tac-013", "tac-014", "tac-015", "tac-016", "tac-017"];
const JAPANESE = /[぀-ヿ㐀-鿿]/;

async function newPage(browser, origin, path, init) {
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
  await page.goto(origin + path);
  await page.waitForTimeout(300);
  return { context, page, errors };
}

test("BaseballDecode English page shows only the 101 translated terms, in English", async function () {
  const server = await startServer(ROOT);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  try {
    const { context, page, errors } = await newPage(browser, origin, "/BaseballDecode/en/");
    try {
      assert.deepEqual(errors, []);
      const data = await page.evaluate(() => ({
        ids: WORDS_DATA.map((w) => w.id).sort(),
        titles: WORDS_DATA.map((w) => w.title),
        notes: Object.entries(window.BD_TERMS_EN)
          .filter(([, v]) => v.note)
          .map(([id, v]) => ({ id, note: v.note })),
        symptoms: WORDS_DATA.flatMap((w) => w.symptoms),
        enTexts: (() => {
          const out = [];
          const walk = (v) => {
            if (typeof v === "string") out.push(v);
            else if (Array.isArray(v)) v.forEach(walk);
            else if (v && typeof v === "object") Object.values(v).forEach(walk);
          };
          walk(window.BD_TERMS_EN);
          return out;
        })(),
        enUiTexts: Object.values(window.BD_UI_STRINGS.en),
        enDiagramTexts: Object.values(window.BD_DIAGRAM_LABELS.en),
        badge: document.getElementById("total-count-badge").textContent,
        uiKeysJa: Object.keys(window.BD_UI_STRINGS.ja).sort(),
        uiKeysEn: Object.keys(window.BD_UI_STRINGS.en).sort(),
        diagramKeysJa: Object.keys(window.BD_DIAGRAM_LABELS.ja).sort(),
        diagramKeysEn: Object.keys(window.BD_DIAGRAM_LABELS.en).sort(),
        legend: window.BD_DIAGRAM_LABELS.en["legend.positions"],
        missingUi: window.BD_UI_MISSING_STRINGS,
        missingDiagram: window.BD_DIAGRAM_MISSING_LABELS,
        bodyText: document.body.innerText,
        coachSyncHidden: document.getElementById("pinned-coachsync-btn").classList.contains("hidden")
          && document.getElementById("modal-coachsync-btn").classList.contains("hidden"),
        tapScorebookHidden: document.getElementById("modal-tapscorebook-links").classList.contains("hidden"),
        formNoteHref: document.querySelector("#modal-formnote-link a").getAttribute("href"),
        pitchCountText: document.getElementById("modal-pitchcount-link").textContent,
        seriesHere: (() => {
          const here = document.querySelector("#dt-series .dt-here");
          return here ? { text: here.textContent, tag: here.tagName } : null;
        })(),
        seriesFormNote: (() => {
          const a = [...document.querySelectorAll("#dt-series a")]
            .find((el) => el.textContent.includes("FormNote"));
          return a ? a.getAttribute("href") : null;
        })()
      }));
      assert.deepEqual(data.ids, [...EN_IDS].sort(), "英語版の語が101語と一致しません");
      assert.equal(data.badge, "101");
      assert.deepEqual(data.uiKeysEn, data.uiKeysJa, "UI_STRINGS.en の key が ja とそろっていません");
      assert.deepEqual(data.diagramKeysEn, data.diagramKeysJa, "DIAGRAM_LABELS.en の key が ja とそろっていません");
      assert.equal(data.legend, "1 P · 2 C · 3 1B · 4 2B · 5 3B · 6 SS · 7 LF · 8 CF · 9 RF");
      assert.deepEqual(data.missingUi, [], "画面の言葉が欠けています");
      assert.deepEqual(data.missingDiagram, [], "図の言葉が欠けています");
      assert.ok(!JAPANESE.test(data.bodyText), "英語の画面に日本語が出ています");
      for (const title of data.titles) {
        assert.ok(!JAPANESE.test(title), "題名に日本語が出ています: " + title);
        assert.ok(/\([A-Za-z ,]+\)$/.test(title), "題名に原語のローマ字かっこ書きがありません: " + title);
        // 原語のローマ字はヘボン式で、長音の母音を重ねない（Chukei、tosu など）。例外はない。
        const romaji = title.match(/\(([A-Za-z ,]+)\)$/)[1];
        assert.ok(!/(aa|ee|ii|oo|uu)/i.test(romaji),
          "題名のかっこ書きに母音を重ねた長音があります: " + title);
      }
      // note では英語版にある語だけを案内する（引用した題名は、かっこ書きの前の題名と一致すること）
      const enTitles = new Set(data.titles.map((t) => t.replace(/\s*\([^)]*\)$/, "")));
      for (const { id, note } of data.notes) {
        for (const m of note.matchAll(/"([^"]+)"/g)) {
          assert.ok(enTitles.has(m[1]),
            id + " の note が英語版にない語を案内しています: " + m[1]);
        }
      }
      for (const symptom of data.symptoms) {
        assert.ok(!/\bpain\b|\bhurt\b/i.test(symptom), "symptoms に痛みの言葉があります: " + symptom);
      }
      for (const text of [...data.enTexts, ...data.enUiTexts, ...data.enDiagramTexts]) {
        assert.ok(!/\b(he|his|shuuto)\b/i.test(text),
          "英語の文に he・his・shuuto が残っています: " + text);
      }
      // 所有格・短縮形のアポストロフィは ’（U+2019）を使う。
      // データの文字列は ' で囲んでいるので、まっすぐな ' を書くと文字列が壊れる。
      for (const text of data.enTexts) {
        assert.ok(!text.includes("'"),
          "英語の文にまっすぐなアポストロフィがあります: " + text);
      }
      assert.equal(data.coachSyncHidden, true, "CoachSync のボタンが出ています");
      assert.equal(data.tapScorebookHidden, true, "TapScorebook のリンクが出ています");
      assert.equal(data.formNoteHref, "/form-note-en/");
      assert.ok(data.pitchCountText.includes("(Japanese only)"), "PitchCount に (Japanese only) がありません");
      assert.ok(data.seriesHere && data.seriesHere.text.includes("BaseballDecode"),
        "シリーズ一覧で BaseballDecode 自身になっていません");
      assert.notEqual(data.seriesHere.tag, "A", "シリーズ一覧の自身がリンクになっています");
      assert.equal(data.seriesFormNote, "/form-note-en/");

      // 101語すべての図と詳細を開いても、日本語と欠けが出ない
      for (const id of EN_IDS) {
        await page.goto(origin + "/BaseballDecode/en/#" + id);
        await page.waitForTimeout(150);
        const modal = await page.evaluate(() => ({
          text: document.getElementById("detail-modal").innerText,
          missingUi: window.BD_UI_MISSING_STRINGS,
          missingDiagram: window.BD_DIAGRAM_MISSING_LABELS,
          related: [...document.querySelectorAll("#modal-related button")]
            .map((el) => el.getAttribute("onclick") || "")
        }));
        assert.ok(!JAPANESE.test(modal.text), id + " の詳細に日本語が出ています");
        assert.deepEqual(modal.missingUi, [], id + " で画面の言葉が欠けています");
        assert.deepEqual(modal.missingDiagram, [], id + " で図の言葉が欠けています");
        for (const onclick of modal.related) {
          const m = onclick.match(/'([a-z]+-\d+)'/);
          assert.ok(m && EN_IDS.includes(m[1]),
            id + " の関連する語が訳のない語へ行っています: " + onclick);
        }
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

test("BaseballDecode English page saves only under baseballdecode-en- keys", async function () {
  const server = await startServer(ROOT);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  try {
    const jaSaved = JSON.stringify(["bat-005"]);
    const { context, page, errors } = await newPage(browser, origin, "/BaseballDecode/en/");
    await page.evaluate((value) => localStorage.setItem("baseballdecode-pinned", value), jaSaved);
    await page.reload();
    await page.waitForTimeout(300);
    try {
      assert.deepEqual(errors, []);
      // 日本語版の見返すカードは英語版に出ない
      const pinBadge = await page.locator("#pin-count-badge").innerText();
      assert.equal(pinBadge.trim(), "0", "日本語版の保存を英語版が読んでいます");
      // カードを見返すカードに入れると、英語版のキーだけに書かれる
      await page.goto(origin + "/BaseballDecode/en/#bat-001");
      await page.waitForTimeout(150);
      await page.locator("#modal-pin-btn").click();
      await page.waitForTimeout(150);
      const stored = await page.evaluate(() => {
        const out = {};
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          out[key] = localStorage.getItem(key);
        }
        return out;
      });
      assert.equal(stored["baseballdecode-pinned"], jaSaved, "日本語版の保存が変わっています");
      const enKeys = Object.keys(stored).filter((k) => k.startsWith("baseballdecode-en-"));
      assert.ok(enKeys.length > 0, "英語版のキーに保存されていません");
      const otherKeys = Object.keys(stored).filter((k) => k.startsWith("baseballdecode-")
        && !k.startsWith("baseballdecode-en-") && k !== "baseballdecode-pinned");
      assert.deepEqual(otherKeys, [], "英語版が日本語版のキーに書いています");
      assert.deepEqual(errors, []);
    } finally {
      await context.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
});

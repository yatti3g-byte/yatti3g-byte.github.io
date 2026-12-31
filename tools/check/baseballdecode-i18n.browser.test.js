// BaseballDecode の日本語以外の言語版の確認。
// 使える言語の一覧（BaseballDecode/langs.js の window.BD_LANGS）で回し、
// どの言語でも、訳した語が出ること（全語そろった言語は日本語版の全語と一致）、
// 日本語が画面に出ないこと、
// 画面・図の言葉の欠けがないこと、関連する語と note の案内先が実在すること、
// 図の文字が枠からはみ出さないこと、保存がその言語の接頭辞だけに書かれて
// 日本語版の保存が変わらないことを確かめる。
// 言語ごとの決まりは下の LANG_RULES の表で持つ。言語を足すときは、
// langs.js に1行足すのとあわせて、ここにもその言語の行を書く。
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const JAPANESE = /[぀-ヿ㐀-鿿]/;

// 言語ごとの決まり。どの言語でも確かめることはテスト本体に書き、
// ここにはその言語だけの決まりを書く。
const LANG_RULES = {
  en: {
    complete: true,
    // 題名の後ろに原語のローマ字かっこ書きがあり、長音の母音を重ねない
    titleRomaji: true,
    longVowelInRomaji: /(aa|ee|ii|oo|uu)/i,
    // 英語の文（語・画面・図）に残してはいけない言葉
    forbiddenWords: /\b(he|his|shuuto)\b/i,
    // symptoms に痛みの言葉を入れない
    symptomForbidden: /\bpain\b|\bhurt\b/i,
    // 図の凡例
    legend: "1 P · 2 C · 3 1B · 4 2B · 5 3B · 6 SS · 7 LF · 8 CF · 9 RF",
    // PitchCount は同じ言語の版につなぐ
    pitchCountHref: "/PitchCount/en/"
  },
  es: {
    complete: true,
    titleRomaji: true,
    longVowelInRomaji: /(aa|ee|ii|oo|uu)/i,
    symptomForbidden: /\bdolor\b|\bmolestia\b/i,
    legend: "1 P · 2 C · 3 1B · 4 2B · 5 3B · 6 SS · 7 LF · 8 CF · 9 RF",
    pitchCountHref: "/PitchCount/es/",
    // まっすぐな引用符は使わない（“ ” を使う）
    straightQuotesForbidden: true
  }
};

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

// 日本語版のページから、言語の一覧と日本語版の全語を読む
async function readLangs(browser, origin) {
  const { context, page, errors } = await newPage(browser, origin, "/BaseballDecode/");
  try {
    assert.deepEqual(errors, []);
    return await page.evaluate(() => ({
      langs: window.BD_LANGS,
      jaIds: window.BD_TERMS.map((w) => w.id).sort()
    }));
  } finally {
    await context.close();
  }
}

test("BaseballDecode translated pages show their translated terms", async function () {
  const server = await startServer(ROOT);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  try {
    const { langs, jaIds } = await readLangs(browser, origin);
    const translated = langs.filter((lang) => lang.code !== "ja");
    assert.ok(translated.length > 0, "日本語以外の言語が langs.js にありません");
    // 言語を足したら、決まりの表にも行を書くこと
    assert.deepEqual(translated.map((lang) => lang.code).sort(),
      Object.keys(LANG_RULES).sort(),
      "langs.js の言語と LANG_RULES の言語がそろっていません");

    for (const lang of translated) {
      const rules = LANG_RULES[lang.code];
      const path = "/BaseballDecode/" + lang.segment;
      const { context, page, errors } = await newPage(browser, origin, path);
      try {
        assert.deepEqual(errors, []);
        const data = await page.evaluate((entry) => {
          const terms = window[entry.globals.terms] || {};
          const walk = (v, out) => {
            if (typeof v === "string") out.push(v);
            else if (Array.isArray(v)) v.forEach((x) => walk(x, out));
            else if (v && typeof v === "object") Object.values(v).forEach((x) => walk(x, out));
            return out;
          };
          // 言語切りかえの相手言語の名前だけは、そのまま出す
          const stripLabels = (text) => window.BD_LANGS
            .reduce((t, l) => t.replaceAll(l.label, ""), text);
          const host = document.createElement("div");
          document.body.appendChild(host);
          const diagramProblems = [];
          for (const type of window.BD_DIAGRAM_TYPES) {
            host.innerHTML = generateDiagramSVG(type);
            const svg = host.querySelector("svg");
            if (!svg) { diagramProblems.push(type + ": 図を描けませんでした"); continue; }
            const viewBox = svg.viewBox.baseVal;
            const bands = host.querySelectorAll(".bd-badge");
            const bandTexts = host.querySelectorAll(".bd-badge-text");
            if (bands.length !== bandTexts.length) {
              diagramProblems.push(type + ": 帯と文字の数が合いません");
            }
            bands.forEach((band, i) => {
              const bandX = Number(band.getAttribute("x"));
              const bandWidth = Number(band.getAttribute("width"));
              if (bandTexts[i] && !(bandTexts[i].getBBox().width < bandWidth)) {
                diagramProblems.push(type + "「" + bandTexts[i].textContent
                  + "」: 文字が帯からはみ出しています");
              }
              if (bandX < viewBox.x || bandX + bandWidth > viewBox.x + viewBox.width) {
                diagramProblems.push(type + ": 帯が図の外へはみ出しています");
              }
            });
            host.querySelectorAll("text").forEach((el) => {
              const box = el.getBBox();
              if (box.x < viewBox.x - 1 || box.x + box.width > viewBox.x + viewBox.width + 1) {
                diagramProblems.push(type + "「" + el.textContent
                  + "」: 文字が図の枠からはみ出しています");
              }
            });
          }
          host.remove();
          return {
            ids: WORDS_DATA.map((w) => w.id).sort(),
            translatedIds: Object.keys(terms).sort(),
            titles: WORDS_DATA.map((w) => w.title),
            notes: Object.entries(terms)
              .filter(([, v]) => v.note)
              .map(([id, v]) => ({ id, note: v.note })),
            symptoms: WORDS_DATA.flatMap((w) => w.symptoms),
            termTexts: walk(terms, []),
            uiTexts: Object.values(window.BD_UI_STRINGS[entry.code] || {}),
            diagramTexts: Object.values(window.BD_DIAGRAM_LABELS[entry.code] || {}),
            badge: document.getElementById("total-count-badge").textContent,
            headCountGap: (() => {
              const badge = document.getElementById("total-count-badge");
              const unit = badge.nextElementSibling;
              return unit.getBoundingClientRect().left - badge.getBoundingClientRect().right;
            })(),
            uiKeysJa: Object.keys(window.BD_UI_STRINGS.ja).sort(),
            uiKeys: Object.keys(window.BD_UI_STRINGS[entry.code] || {}).sort(),
            diagramKeysJa: Object.keys(window.BD_DIAGRAM_LABELS.ja).sort(),
            diagramKeys: Object.keys(window.BD_DIAGRAM_LABELS[entry.code] || {}).sort(),
            legend: (window.BD_DIAGRAM_LABELS[entry.code] || {})["legend.positions"],
            missingUi: window.BD_UI_MISSING_STRINGS,
            missingDiagram: window.BD_DIAGRAM_MISSING_LABELS,
            bodyText: stripLabels(document.body.innerText),
            diagramProblems,
            coachSyncHidden: document.getElementById("pinned-coachsync-btn").classList.contains("hidden")
              && document.getElementById("modal-coachsync-btn").classList.contains("hidden"),
            tapScorebookHidden: document.getElementById("modal-tapscorebook-links").classList.contains("hidden")
              // TapScorebook へのリンクを持つ語（run-008）を開いても出ない
              && (openDetailModal("run-008"), document.getElementById("modal-tapscorebook-links").classList.contains("hidden")),
            formNoteHref: document.querySelector("#modal-formnote-link a").getAttribute("href"),
            pitchCountHrefs: [...document.querySelectorAll('a[data-i18n="common.pitchCountLink"]')].map((a) => a.getAttribute("href")),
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
          };
        }, lang);
        const at = lang.code + ": ";
        if (rules.complete) {
          // 全語そろった言語は、訳した語が日本語版の全語と一致する
          // （語を足したら訳も同じPRで足す）
          assert.deepEqual(data.translatedIds, jaIds, at + "訳した語が日本語版の全語と一致しません");
          assert.deepEqual(data.ids, jaIds, at + "出る語が日本語版の全語と一致しません");
        } else {
          // まだ全語がそろっていない言語は、出る語＝訳した語で、
          // 訳した語はすべて日本語版にある id であること
          assert.deepEqual(data.ids, data.translatedIds, at + "出る語が訳した語と一致しません");
          for (const id of data.translatedIds) {
            assert.ok(jaIds.includes(id), at + "訳した語が日本語版にない id です: " + id);
          }
        }
        assert.equal(data.badge, String(data.ids.length), at + "語数の表示が合いません");
        assert.ok(data.headCountGap > 1, at + "ヘッダーの語数の数と単位の間に空白がありません");
        assert.deepEqual(data.uiKeys, data.uiKeysJa, at + "画面の文言の key が ja とそろっていません");
        assert.deepEqual(data.diagramKeys, data.diagramKeysJa, at + "図の言葉の key が ja とそろっていません");
        if (rules.legend) assert.equal(data.legend, rules.legend, at + "図の凡例が合いません");
        assert.deepEqual(data.missingUi, [], at + "画面の言葉が欠けています");
        assert.deepEqual(data.missingDiagram, [], at + "図の言葉が欠けています");
        assert.deepEqual(data.diagramProblems, [], at + "図の文字が枠からはみ出しています");
        assert.ok(!JAPANESE.test(data.bodyText), at + "画面に日本語が出ています");
        for (const title of data.titles) {
          assert.ok(!JAPANESE.test(title), at + "題名に日本語が出ています: " + title);
          if (rules.titleRomaji) {
            assert.ok(/\([A-Za-z ,-]+\)$/.test(title),
              at + "題名に原語のローマ字かっこ書きがありません: " + title);
            const romaji = title.match(/\(([A-Za-z ,-]+)\)$/)[1];
            assert.ok(!rules.longVowelInRomaji.test(romaji),
              at + "題名のかっこ書きに母音を重ねた長音があります: " + title);
          }
        }
        // note ではその言語にある語だけを案内する（引用した題名は、かっこ書きの前の題名と一致すること）
        const titles = new Set(data.titles.map((t) => t.replace(/\s*\([^)]*\)$/, "")));
        for (const { id, note } of data.notes) {
          for (const m of note.matchAll(/"([^"]+)"|“([^”]+)”/g)) {
            assert.ok(titles.has(m[1] || m[2]),
              at + id + " の note がその言語にない語を案内しています: " + (m[1] || m[2]));
          }
        }
        if (rules.symptomForbidden) {
          for (const symptom of data.symptoms) {
            assert.ok(!rules.symptomForbidden.test(symptom),
              at + "symptoms に痛みの言葉があります: " + symptom);
          }
        }
        if (rules.forbiddenWords) {
          for (const text of [...data.termTexts, ...data.uiTexts, ...data.diagramTexts]) {
            assert.ok(!rules.forbiddenWords.test(text),
              at + "文に残してはいけない言葉があります: " + text);
          }
        }
        // 所有格・短縮形のアポストロフィは ’（U+2019）を使う。
        // 語のデータの文字列は ' で囲んでいるので、まっすぐな ' を書くと文字列が壊れる。
        for (const text of data.termTexts) {
          assert.ok(!text.includes("'"),
            at + "語の文にまっすぐなアポストロフィがあります: " + text);
        }
        if (rules.straightQuotesForbidden) {
          for (const text of [...data.termTexts, ...data.uiTexts, ...data.diagramTexts]) {
            assert.ok(!text.includes("'") && !text.includes('"'),
              at + "文にまっすぐな引用符があります: " + text);
          }
        }
        // CoachSync の同じ言語の版がある言語（langs.js の coachSync）だけ、ドリルを渡すボタンを出す
        assert.equal(data.coachSyncHidden, !lang.coachSync, at + (lang.coachSync ? "CoachSync のボタンが出ていません" : "CoachSync のボタンが出ています"));
        assert.equal(data.tapScorebookHidden, true, at + "TapScorebook のリンクが出ています");
        assert.equal(data.formNoteHref, lang.formNote, at + "FormNote のリンク先が合いません");
        if (rules.pitchCountHref) {
          assert.deepEqual(data.pitchCountHrefs, [rules.pitchCountHref, rules.pitchCountHref], at + "PitchCount のリンク先が合いません");
          assert.doesNotMatch(data.pitchCountText, /Japanese only|solo en japonés/, at + "PitchCount が日本語だけと書いてあります");
        }
        assert.ok(data.seriesHere && data.seriesHere.text.includes("BaseballDecode"),
          at + "シリーズ一覧で BaseballDecode 自身になっていません");
        assert.notEqual(data.seriesHere.tag, "A", at + "シリーズ一覧の自身がリンクになっています");
        assert.equal(data.seriesFormNote, lang.formNote, at + "シリーズ一覧の FormNote が合いません");

        // 全語の図と詳細を開いても、日本語と欠けが出ない
        for (const id of data.ids) {
          await page.goto(origin + path + "#" + id);
          await page.waitForTimeout(150);
          const modal = await page.evaluate(() => ({
            text: window.BD_LANGS.reduce(
              (t, l) => t.replaceAll(l.label, ""),
              document.getElementById("detail-modal").innerText),
            missingUi: window.BD_UI_MISSING_STRINGS,
            missingDiagram: window.BD_DIAGRAM_MISSING_LABELS,
            related: [...document.querySelectorAll("#modal-related button")]
              .map((el) => el.getAttribute("onclick") || "")
          }));
          assert.ok(!JAPANESE.test(modal.text), at + id + " の詳細に日本語が出ています");
          assert.deepEqual(modal.missingUi, [], at + id + " で画面の言葉が欠けています");
          assert.deepEqual(modal.missingDiagram, [], at + id + " で図の言葉が欠けています");
          for (const onclick of modal.related) {
            const m = onclick.match(/'([a-z]+-\d+)'/);
            assert.ok(m && data.ids.includes(m[1]),
              at + id + " の関連する語が訳のない語へ行っています: " + onclick);
          }
        }
        assert.deepEqual(errors, []);
      } finally {
        await context.close();
      }
    }
  } finally {
    await browser.close();
    server.close();
  }
});

test("BaseballDecode translated pages save only under their own language keys", async function () {
  const server = await startServer(ROOT);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  try {
    const { langs } = await readLangs(browser, origin);
    const jaPrefix = langs.find((lang) => lang.code === "ja").storagePrefix;
    for (const lang of langs.filter((l) => l.code !== "ja")) {
      const path = "/BaseballDecode/" + lang.segment;
      const jaSaved = JSON.stringify(["bat-005"]);
      const { context, page, errors } = await newPage(browser, origin, path);
      await page.evaluate(([key, value]) => localStorage.setItem(key, value),
        [jaPrefix + "pinned", jaSaved]);
      await page.reload();
      await page.waitForTimeout(300);
      try {
        assert.deepEqual(errors, []);
        // 日本語版の見返すカードはその言語のページに出ない
        const pinBadge = await page.locator("#pin-count-badge").innerText();
        assert.equal(pinBadge.trim(), "0",
          lang.code + ": 日本語版の保存をその言語のページが読んでいます");
        // カードを見返すカードに入れると、その言語のキーだけに書かれる
        await page.goto(origin + path + "#bat-001");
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
        assert.equal(stored[jaPrefix + "pinned"], jaSaved,
          lang.code + ": 日本語版の保存が変わっています");
        const ownKeys = Object.keys(stored).filter((k) => k.startsWith(lang.storagePrefix));
        assert.ok(ownKeys.length > 0, lang.code + ": その言語のキーに保存されていません");
        const otherKeys = Object.keys(stored).filter((k) => k.startsWith(jaPrefix)
          && !k.startsWith(lang.storagePrefix) && k !== jaPrefix + "pinned");
        assert.deepEqual(otherKeys, [],
          lang.code + ": その言語のページが日本語版のキーに書いています");
        assert.deepEqual(errors, []);
      } finally {
        await context.close();
      }
    }
  } finally {
    await browser.close();
    server.close();
  }
});

// HTML の原文から meta の content を、最後の引用符まで読む。
// content の中にまっすぐな " があると、ブラウザはそこで値を切ってしまうため、
// 原文の全文と読みこんだ値が一致するかで、途中で切れていないことを確かめる。
function metaContentsFromSource(file) {
  const html = readFileSync(file, "utf8");
  const out = {};
  for (const tag of html.match(/<meta[^>]*>/g) || []) {
    const key = tag.match(/(?:name|property)="([^"]+)"/);
    const content = tag.match(/content="(.*)"\s*\/?>$/);
    if (key && content && (key[1] === "description" || key[1] === "og:description")) {
      out[key[1]] = content[1]
        .replaceAll("&quot;", '"')
        .replaceAll("&#39;", "'")
        .replaceAll("&lt;", "<")
        .replaceAll("&gt;", ">")
        .replaceAll("&amp;", "&");
    }
  }
  return out;
}

test("BaseballDecode pages keep description meta intact to the last word", async function () {
  const server = await startServer(ROOT);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  try {
    const { langs } = await readLangs(browser, origin);
    for (const lang of langs) {
      const pages = [
        { file: lang.entry, path: "/BaseballDecode/" + lang.segment },
        { file: lang.help, path: "/BaseballDecode/" + lang.segment + "help.html" }
      ];
      for (const { file, path } of pages) {
        const expected = metaContentsFromSource(join(ROOT, "BaseballDecode", file));
        assert.deepEqual(Object.keys(expected).sort(), ["description", "og:description"],
          lang.code + " " + file + ": description の meta がそろっていません");
        const { context, page, errors } = await newPage(browser, origin, path);
        try {
          assert.deepEqual(errors, []);
          const actual = await page.evaluate(() => ({
            description: document.querySelector('meta[name="description"]')?.content,
            "og:description": document.querySelector('meta[property="og:description"]')?.content
          }));
          assert.deepEqual(actual, expected,
            lang.code + " " + file + ": description が途中で切れています");
        } finally {
          await context.close();
        }
      }
    }
  } finally {
    await browser.close();
    server.close();
  }
});

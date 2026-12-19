// BaseballDecode の図の文字の帯（badge）の確認。
// 全部の図を開き、各 badge の文字の幅が帯の四角の幅より小さいことと、
// 帯が図（viewBox）の中に収まっていることを確かめる。
import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");

test("BaseballDecode diagram badge text fits inside its band", async function () {
  const server = await startServer(ROOT);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({
      viewport: { width: 375, height: 812 },
      reducedMotion: "reduce",
      timezoneId: "Asia/Tokyo"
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
      const result = await page.evaluate(() => {
        const host = document.createElement("div");
        document.body.appendChild(host);
        const problems = [];
        let badgeCount = 0;
        for (const type of window.BD_DIAGRAM_TYPES) {
          host.innerHTML = generateDiagramSVG(type);
          const svg = host.querySelector("svg");
          const viewBoxWidth = svg.viewBox.baseVal.width;
          const bands = host.querySelectorAll(".bd-badge");
          const texts = host.querySelectorAll(".bd-badge-text");
          if (bands.length !== texts.length) {
            problems.push(type + ": 帯と文字の数が合いません");
            continue;
          }
          bands.forEach((band, i) => {
            badgeCount++;
            const bandX = Number(band.getAttribute("x"));
            const bandWidth = Number(band.getAttribute("width"));
            const textWidth = texts[i].getBBox().width;
            if (!(textWidth < bandWidth)) {
              problems.push(type + "「" + texts[i].textContent + "」: 文字の幅 "
                + textWidth.toFixed(1) + " が帯の幅 " + bandWidth + " 以上です");
            }
            if (bandX < 0 || bandX + bandWidth > viewBoxWidth) {
              problems.push(type + "「" + texts[i].textContent + "」: 帯が図の外へはみ出しています（"
                + bandX.toFixed(1) + "〜" + (bandX + bandWidth).toFixed(1) + "）");
            }
          });
        }
        host.remove();
        return { badgeCount, problems };
      });
      assert.ok(result.badgeCount > 0, "badge が1つも見つかりませんでした");
      assert.deepEqual(result.problems, [], "badge の文字が帯に収まっていません");
      assert.deepEqual(errors, [], "ページでエラーが出ています");
    } finally {
      await context.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
});

test("BaseballDecode diagram labels all come from the label table", async function () {
  const server = await startServer(ROOT);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({
      viewport: { width: 375, height: 812 },
      reducedMotion: "reduce",
      timezoneId: "Asia/Tokyo"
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
      const result = await page.evaluate(() => {
        const host = document.createElement("div");
        document.body.appendChild(host);
        let drawn = 0;
        for (const type of window.BD_DIAGRAM_TYPES) {
          host.innerHTML = generateDiagramSVG(type);
          if (host.querySelector("svg")) drawn++;
        }
        host.remove();
        return {
          drawn,
          total: window.BD_DIAGRAM_TYPES.length,
          missing: window.BD_DIAGRAM_MISSING_LABELS
        };
      });
      assert.equal(result.drawn, result.total, "描けない図の種類があります");
      assert.deepEqual(result.missing, [],
        "対応表にない図の言葉があります: " + result.missing.join(", "));
      assert.deepEqual(errors, [], "ページでエラーが出ています");
    } finally {
      await context.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
});

test("BaseballDecode labeled diagram text all comes from the label table", async function () {
  const server = await startServer(ROOT);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({
      viewport: { width: 375, height: 812 },
      reducedMotion: "reduce",
      timezoneId: "Asia/Tokyo"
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
      const result = await page.evaluate(() => {
        const host = document.createElement("div");
        document.body.appendChild(host);
        const values = new Set(Object.values(window.BD_DIAGRAM_LABELS.ja));
        const problems = [];
        let textCount = 0;
        for (const type of window.BD_DIAGRAM_LABELED_TYPES) {
          if (!window.BD_DIAGRAM_TYPES.includes(type)) {
            problems.push(type + ": BD_DIAGRAM_TYPES にありません");
            continue;
          }
          host.innerHTML = generateDiagramSVG(type);
          if (!host.querySelector("svg")) {
            problems.push(type + ": 図を描けませんでした");
            continue;
          }
          host.querySelectorAll("text").forEach((el) => {
            textCount++;
            if (!values.has(el.textContent)) {
              problems.push(type + "「" + el.textContent + "」: 対応表にない文字です");
            }
          });
        }
        host.remove();
        return {
          labeled: window.BD_DIAGRAM_LABELED_TYPES.length,
          textCount,
          problems
        };
      });
      assert.ok(result.labeled > 0, "決まりに従う図の一覧が空です");
      assert.ok(result.textCount > 0, "決まりに従う図に文字が見つかりませんでした");
      assert.deepEqual(result.problems, [],
        "図の文字が対応表と合っていません");
      assert.deepEqual(errors, [], "ページでエラーが出ています");
    } finally {
      await context.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
});

test("BaseballDecode diagram player labels are position numbers, not kanji", async function () {
  const server = await startServer(ROOT);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({
      viewport: { width: 375, height: 812 },
      reducedMotion: "reduce",
      timezoneId: "Asia/Tokyo"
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
      const result = await page.evaluate(() => {
        const host = document.createElement("div");
        document.body.appendChild(host);
        // 守備位置の漢字1文字は残さない。選手の丸の文字は
        // 番号（1〜9）と、走者・ほかの決まった文字だけにする
        const kanji = new Set(["投", "捕", "一", "二", "三", "遊", "左", "中", "右"]);
        const allowed = new Set([
          "1", "2", "3", "4", "5", "6", "7", "8", "9",
          "R", "R1", "R2", "R3", "前", "守", "打", "走", "付", "コ"
        ]);
        const problems = [];
        let playerCount = 0;
        let numberCount = 0;
        for (const type of window.BD_DIAGRAM_TYPES) {
          host.innerHTML = generateDiagramSVG(type);
          host.querySelectorAll("text").forEach((el) => {
            if (kanji.has(el.textContent)) {
              problems.push(type + "「" + el.textContent + "」: 守備位置の漢字が残っています");
            }
            // 選手の丸（半径8の円）のすぐ後ろの文字が、その選手の記号
            const prev = el.previousElementSibling;
            const isPlayer = prev && prev.tagName.toLowerCase() === "circle"
              && prev.getAttribute("r") === "8"
              && prev.getAttribute("stroke") === "#FFFFFF"
              && el.getAttribute("font-size") === "8"
              && el.getAttribute("fill") === "#FFFFFF"
              && el.getAttribute("x") === prev.getAttribute("cx");
            if (!isPlayer) return;
            playerCount++;
            if (/^[1-9]$/.test(el.textContent)) numberCount++;
            if (!allowed.has(el.textContent)) {
              problems.push(type + "「" + el.textContent + "」: 選手の丸の文字が決まった文字ではありません");
            }
          });
        }
        host.remove();
        return { playerCount, numberCount, problems };
      });
      assert.ok(result.playerCount > 0, "選手の丸が1つも見つかりませんでした");
      assert.ok(result.numberCount > 0, "守備位置の番号が1つも見つかりませんでした");
      assert.deepEqual(result.problems, [], "図の守備位置の文字が番号になっていません");
      assert.deepEqual(errors, [], "ページでエラーが出ています");
    } finally {
      await context.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
});

test("BaseballDecode diagram legend shows only when position numbers appear", async function () {
  const server = await startServer(ROOT);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({
      viewport: { width: 375, height: 812 },
      reducedMotion: "reduce",
      timezoneId: "Asia/Tokyo"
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
      const result = await page.evaluate(() => {
        const legend = document.getElementById("modal-diagram-legend");
        const caption = document.getElementById("modal-diagram-caption");
        const byType = {};
        let shown = 0;
        let hidden = 0;
        for (const w of WORDS_DATA) {
          if (!w.diagramType) continue;
          openDetailModal(w.id);
          const visible = !legend.classList.contains("hidden")
            && legend.getBoundingClientRect().height > 0;
          // 凡例は図の下、説明（diagramCaption）の上にあること
          const aboveCaption = legend.compareDocumentPosition(caption)
            & Node.DOCUMENT_POSITION_FOLLOWING;
          const entry = {
            visible,
            text: legend.textContent,
            aboveCaption: Boolean(aboveCaption)
          };
          if (!byType[w.diagramType]) byType[w.diagramType] = entry;
          if (visible) shown++; else hidden++;
        }
        return {
          byType,
          shown,
          hidden,
          legendText: window.BD_DIAGRAM_LABELS.ja["legend.positions"]
        };
      });
      assert.equal(result.legendText, "1投 2捕 3一 4二 5三 6遊 7左 8中 9右",
        "対応表の凡例が違います");
      assert.ok(result.shown > 0, "凡例が出る語がありません");
      assert.ok(result.hidden > 0, "凡例が出ない語がありません");
      // 守備位置の番号が出る図では凡例が出る
      assert.ok(result.byType["pos-base"].visible,
        "pos-base で凡例が出ていません");
      assert.equal(result.byType["pos-base"].text, result.legendText,
        "pos-base の凡例の文字が違います");
      assert.ok(result.byType["pos-base"].aboveCaption,
        "凡例が説明の上にありません");
      // 体の動きの図と、守備位置の番号が出ないダイヤモンド図では出ない
      assert.ok(!result.byType["bat-open"].visible,
        "bat-open で凡例が出ています");
      assert.ok(!result.byType["run-rundown"].visible,
        "run-rundown で凡例が出ています");
      assert.deepEqual(errors, [], "ページでエラーが出ています");
    } finally {
      await context.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
});

// QRコードの共通部品 shared/qr.v1.js（window.DTQR）の確認。
// a. 今の5ページ（TapScore・CoachSync・FormNote 3言語）の qrMatrix と
//    DTQR.matrix に同じ文字を渡し、返る模様が1マスも違わないこと。
//    今の qrMatrix は、テスト実行時に各ページの HTML から定義を取り出して
//    評価する（コピーを手で書かない）。
// b. 作った模様を jsQR で読み取り、元の文字に戻ること。
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import jsQR from "jsqr";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..", "..");

// 各アプリが帯に入れる実際のURL
// - TapScore・CoachSync: ページ内の APP_URL（固定文字列）
// - FormNote 3言語: location.origin + location.pathname（index.html は除く）
//   なので、公開URLでは次の形になる
const PAGES = [
  { name: "TapScore", file: "TapScore/index.html", url: "https://yatti3g-byte.github.io/TapScore/" },
  { name: "CoachSync", file: "CoachSync/index.html", url: "https://yatti3g-byte.github.io/CoachSync/" },
  { name: "FormNote (ja)", file: "form-note/index.html", url: "https://yatti3g-byte.github.io/form-note/" },
  { name: "FormNote (en)", file: "form-note-en/index.html", url: "https://yatti3g-byte.github.io/form-note-en/" },
  { name: "FormNote (es)", file: "form-note-es/index.html", url: "https://yatti3g-byte.github.io/form-note-es/" }
];

// ページの HTML から function qrMatrix(...) { ... } の定義を取り出す。
// 文字列・コメントの中の波かっこは数えない。
function extractQrMatrix(html, pageName) {
  const start = html.indexOf("function qrMatrix(");
  assert.notEqual(start, -1, pageName + ": qrMatrix の定義が見つかりません");
  let i = html.indexOf("{", start);
  assert.notEqual(i, -1, pageName + ": qrMatrix の本体が見つかりません");
  let depth = 0;
  let state = null; // null | "'" | '"' | "`" | "//" | "/*"
  for (; i < html.length; i++) {
    const c = html[i];
    const next = html[i + 1];
    if (state === "//") {
      if (c === "\n") state = null;
      continue;
    }
    if (state === "/*") {
      if (c === "*" && next === "/") { state = null; i++; }
      continue;
    }
    if (state) {
      if (c === "\\") { i++; continue; }
      if (c === state) state = null;
      continue;
    }
    if (c === "/" && next === "/") { state = "//"; i++; continue; }
    if (c === "/" && next === "*") { state = "/*"; i++; continue; }
    if (c === "'" || c === '"' || c === "`") { state = c; continue; }
    if (c === "{") depth++;
    else if (c === "}") {
      depth--;
      if (depth === 0) return html.slice(start, i + 1);
    }
  }
  assert.fail(pageName + ": qrMatrix の定義の終わりが見つかりません");
}

function loadPageQrMatrix(page) {
  const html = fs.readFileSync(path.join(ROOT, page.file), "utf8");
  const source = extractQrMatrix(html, page.name);
  const sandbox = { TextEncoder: TextEncoder };
  vm.runInNewContext(source + "\nthis.qrMatrix = qrMatrix;", sandbox);
  assert.equal(typeof sandbox.qrMatrix, "function", page.name + ": qrMatrix を取り出せませんでした");
  return sandbox.qrMatrix;
}

function loadDtqr() {
  const source = fs.readFileSync(path.join(ROOT, "shared", "qr.v1.js"), "utf8");
  const window = {};
  vm.runInNewContext(source, { window: window, TextEncoder: TextEncoder });
  assert.equal(typeof window.DTQR.matrix, "function", "DTQR.matrix がありません");
  return window.DTQR;
}

const dtqr = loadDtqr();
const pageQrMatrices = PAGES.map(function (page) {
  return { name: page.name, qrMatrix: loadPageQrMatrix(page) };
});

// 比べる文字。作れる最大の長さは、UTF-8 のバイト数で78バイト
// （バージョン4・誤り訂正L。ASCII なら78文字、日本語なら26文字）。
const TEXTS = [
  { label: "TapScore のURL", text: PAGES[0].url },
  { label: "CoachSync のURL", text: PAGES[1].url },
  { label: "FormNote (ja) のURL", text: PAGES[2].url },
  { label: "FormNote (en) のURL", text: PAGES[3].url },
  { label: "FormNote (es) のURL", text: PAGES[4].url },
  { label: "空の文字", text: "" },
  { label: "日本語", text: "少年野球の記録" },
  { label: "絵文字", text: "⚾🏟️" },
  { label: "作れる最大の長さ（ASCII 78文字）", text: "a".repeat(78) },
  { label: "最大より1文字多い長さ（ASCII 79文字）", text: "a".repeat(79) },
  { label: "作れる最大の長さ（日本語26文字＝78バイト）", text: "あ".repeat(26) },
  { label: "最大より1文字多い長さ（日本語27文字＝81バイト）", text: "あ".repeat(27) },
  // バージョンの境目（17/18・32/33・53/54バイト）
  { label: "ASCII 17文字", text: "b".repeat(17) },
  { label: "ASCII 18文字", text: "b".repeat(18) },
  { label: "ASCII 32文字", text: "b".repeat(32) },
  { label: "ASCII 33文字", text: "b".repeat(33) },
  { label: "ASCII 53文字", text: "b".repeat(53) },
  { label: "ASCII 54文字", text: "b".repeat(54) }
];

test("DTQR.matrix matches qrMatrix of all 5 pages, cell by cell", function () {
  for (const item of TEXTS) {
    const expected = dtqr.matrix(item.text);
    for (const page of pageQrMatrices) {
      const actual = page.qrMatrix(item.text);
      // vm の中で作られた配列は、そのままでは deepEqual で比べられないため JSON 化する
      assert.deepEqual(
        actual === null ? null : JSON.parse(JSON.stringify(actual)),
        expected === null ? null : JSON.parse(JSON.stringify(expected)),
        page.name + " / " + item.label + " で模様が違います"
      );
    }
  }
});

test("DTQR.matrix returns null (without throwing) when it cannot be made", function () {
  assert.equal(dtqr.matrix("a".repeat(79)), null);
  assert.equal(dtqr.matrix("あ".repeat(27)), null);
  assert.equal(dtqr.matrix("a".repeat(1000)), null);
});

// 模様から読み取り用の画像を組み立てる（まわりに4マスの余白）
function matrixToImageData(matrix) {
  const n = matrix.length;
  const quiet = 4;
  const scale = 8;
  const size = (n + quiet * 2) * scale;
  const data = new Uint8ClampedArray(size * size * 4).fill(255);
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (!matrix[r][c]) continue;
      for (let y = 0; y < scale; y++) {
        for (let x = 0; x < scale; x++) {
          const i = (((r + quiet) * scale + y) * size + (c + quiet) * scale + x) * 4;
          data[i] = 0;
          data[i + 1] = 0;
          data[i + 2] = 0;
        }
      }
    }
  }
  return { data: data, width: size, height: size };
}

// 読み取りを確かめる文字：各アプリの実際のURLと日本語（＋絵文字・空・最大の長さ）
const DECODE_TEXTS = [
  { label: "TapScore のURL", text: PAGES[0].url },
  { label: "CoachSync のURL", text: PAGES[1].url },
  { label: "FormNote (ja) のURL", text: PAGES[2].url },
  { label: "FormNote (en) のURL", text: PAGES[3].url },
  { label: "FormNote (es) のURL", text: PAGES[4].url },
  { label: "日本語", text: "少年野球の記録" },
  { label: "絵文字", text: "⚾🏟️" },
  { label: "空の文字", text: "" },
  { label: "作れる最大の長さ（ASCII 78文字）", text: "a".repeat(78) }
];

test("jsQR reads DTQR.matrix patterns back to the original text", function () {
  for (const item of DECODE_TEXTS) {
    const matrix = dtqr.matrix(item.text);
    assert.notEqual(matrix, null, item.label + ": 模様を作れませんでした");
    const image = matrixToImageData(matrix);
    const result = jsQR(image.data, image.width, image.height);
    assert.notEqual(result, null, item.label + ": jsQR で読み取れませんでした");
    assert.equal(result.data, item.text, item.label + ": 読み取った文字が元の文字と違います");
  }
});

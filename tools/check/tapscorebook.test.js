// TapScorebook のプレーのデータ（data/plays.js。Issue #225）
// - 公開したプレーの id が消えていない・重なっていない
// - プレーの形（早稲田式の記号、図、説明）。慶應式は 2027-01-01 にやめた
// - 一覧カードの文と「違い」の組が、実在するプレーを指す
// - BaseballDecode へのリンク先の用語が実在し、題名が BaseballDecode と同じ
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { test } from "node:test";

const require = createRequire(import.meta.url);
const ROOT = path.resolve(process.cwd(), "../..");
globalThis.window = globalThis;
const BD = path.join(ROOT, "BaseballDecode/data");
for (const f of fs.readdirSync(BD).filter(f => /^terms-.*\.js$/.test(f))) require(path.join(BD, f));
require(path.join(ROOT, "TapScorebook/data/plays.js"));
const { plays, cardText, diffs, bdLinks } = globalThis.TSB_DATA;
const BD_TITLE = new Map(globalThis.BD_TERMS.map(t => [t.id, t.title]));
const IDS = new Set(plays.map(p => p.id));

const PUBLISHED = ["fly-out", "ground-out", "single-hit", "double-hit", "triple-hit", "home-run", "inning-end", "infield-hit",
  "error-throwing", "error-fielding", "error-fly-drop", "fielders-choice", "unassisted-out", "strikeout-swinging-looking",
  "dropped-third-strike", "walk-hbp", "runner-advance", "stolen-base", "wp-vs-pb", "sacrifice-bunt", "sacrifice-fly",
  "double-play", "runner-out-on-base", "force-tag-out", "position-swap", "pinch-hitter", "pitcher-change",
  "rundown-out",
  "infield-fly", "batting-interference", "squeeze", "balk", "intentional-walk", "obstruction", "runner-interference", "pinch-runner",
  "intentional-drop", "ground-rule-double"];
const CATEGORIES = ["basic", "batted", "strikeout", "runner", "sub"];

test("公開したプレーの id が消えていない・重なっていない", () => {
  for (const id of PUBLISHED) assert.ok(IDS.has(id), id);
  assert.equal(IDS.size, plays.length);
  for (const id of IDS) assert.match(id, /^[a-z0-9]+(-[a-z0-9]+)*$/, id);
});

test("プレーの形がそろっている（記号は早稲田式だけ）", () => {
  for (const p of plays) {
    for (const k of ["plainSummary", "catLabel", "title", "keywords", "conclusionText", "position", "reason"]) assert.ok(typeof p[k] === "string" && p[k], `${p.id} ${k}`);
    assert.ok(CATEGORIES.includes(p.category), `${p.id} category`);
    assert.ok(typeof p.sym === "string" && p.sym, `${p.id} sym`);
    assert.ok(typeof p.symbols === "string" && p.symbols, `${p.id} symbols`);
    assert.ok(p.diagram && Array.isArray(p.diagram.bases) && typeof p.diagram.label === "string", `${p.id} diagram`);
    if (p.terms) for (const t of p.terms) assert.ok(t.term && t.desc, `${p.id} terms`);
  }
  // 同じ分類のプレーは、同じ見出し
  for (const c of CATEGORIES) assert.equal(new Set(plays.filter(p => p.category === c).map(p => p.catLabel)).size, 1, c);
});

test("早稲田式のフライの印（⌒）は、説明の文で番号の横に書かない（番号の上にのせる印のため）", () => {
  for (const p of plays) {
    for (const text of [p.symbols, p.conclusionText, p.position, p.reason, p.symExample || ""]) {
      assert.doesNotMatch(text, /\d\s*⌒/, `${p.id}：「数字⌒」は画面で上にのらない文の中にある`);
    }
  }
  // 記号（sym・図の文字）は、画面で ⌒ を上にのせて描く
  assert.equal(plays.find(p => p.id === "fly-out").sym, "7⌒");
});

test("早稲田式の記号が資料の形になっている（2027-01-01 に NPB 監修の少年野球のスコアの本などで確認）", () => {
  const sym = id => plays.find(p => p.id === id).sym;
  // ヒットは、ひし形の辺に沿った線（到達した塁まで）＋打球方向の番号。内野安打は番号を丸で囲む
  assert.equal(sym("single-hit"), "／ 7");
  assert.equal(sym("double-hit"), "／＼ 9");
  assert.equal(sym("triple-hit"), "／＼／ 8");
  assert.equal(sym("home-run"), "◇ 7");
  assert.equal(sym("infield-hit"), "／ ⑥");
  // 3アウトの区切りは、右下の角に斜線2本
  assert.equal(sym("inning-end"), "//");
  // 犠打の説明に、犠飛の印（△）を犠打の印として書かない
  assert.doesNotMatch(plays.find(p => p.id === "sacrifice-bunt").symbols, /△/);
  // Issue #235：記号の正は早稲田式の記入例1つ（bb-ump.com）。犠打・犠飛とも ◇、空振り K・見逃し Kc、四球 B・死球 DB
  assert.equal(sym("sacrifice-bunt"), "◇ 1-3");
  assert.equal(sym("sacrifice-fly"), "◇ 8⌒"); // 犠飛はフライなので、番号の上に ⌒ をのせる
  assert.equal(sym("strikeout-swinging-looking"), "K / Kc");
  assert.equal(sym("walk-hbp"), "B / DB");
  for (const id of ["sacrifice-bunt", "sacrifice-fly", "strikeout-swinging-looking", "walk-hbp"]) {
    const p = plays.find(x => x.id === id);
    assert.equal(p.diagram.label, p.sym, id + "：図の文字と記号が同じ");
  }
});

test("ヒットの図の文字に、進塁線の印（／＼◇）を重ねて書かない（線は図に描くため）", () => {
  // 記号（sym）は線も文字で表す（カードには図がないため）。図（diagram）は進塁線を描くので、文字は番号だけにする
  for (const [id, label] of [["single-hit", "7"], ["double-hit", "9"], ["triple-hit", "8"], ["home-run", "7"], ["infield-hit", "⑥"], ["ground-rule-double", "9"]]) {
    assert.equal(plays.find(p => p.id === id).diagram.label, label, id);
  }
  for (const p of plays) if (p.diagram.bases.length) assert.doesNotMatch(p.diagram.label, /[／＼◇]/, p.id + "：進塁線を描く図に線の印を重ねて書いている");
});

test("慶應式の記号や説明が残っていない", () => {
  const text = fs.readFileSync(path.join(ROOT, "TapScorebook/data/plays.js"), "utf8");
  assert.doesNotMatch(text, /keio|慶應/);
});

test("シリーズのアプリへのリンク（apps）が、実在するアプリの入口を指す", () => {
  for (const p of plays) for (const [href, text] of p.apps || []) {
    assert.match(href, /^\/[A-Za-z]+\/$/, p.id);
    assert.ok(fs.existsSync(path.join(ROOT, href, "index.html")), `${p.id} → ${href}`);
    assert.ok(text, p.id);
  }
  assert.deepEqual(plays.find(p => p.id === "pitcher-change").apps.map(a => a[0]), ["/PitchCount/"]);
});

test("一覧カードの文と「違い」の組が、実在するプレーを指す", () => {
  assert.deepEqual(Object.keys(cardText).sort(), [...IDS].sort());
  for (const [id, t] of Object.entries(cardText)) assert.ok(t[0] && t[1], id);
  for (const d of diffs) for (const id of d.ids) assert.ok(IDS.has(id), id);
});

test("BaseballDecode へのリンク先の用語が実在し、題名が同じ", () => {
  for (const [id, links] of Object.entries(bdLinks)) {
    assert.ok(IDS.has(id), id);
    for (const [term, title] of links) assert.equal(title, BD_TITLE.get(term), `${id} → ${term}`);
  }
  // BaseballDecode の語から TapScorebook へのリンクも、実在するプレーを指す
  for (const t of globalThis.BD_TERMS) for (const id of (t.links && t.links.tapscorebook) || []) assert.ok(IDS.has(id), `${t.id} → ${id}`);
});

// PlayRead の場面データと、判断の表の引き方・前の版の記録の読みかえ（Issue #222）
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
require(path.join(BD, "positioning.js"));
require(path.join(ROOT, "TapScorebook/data/plays.js"));
require(path.join(ROOT, "PlayRead/data/scenes.js"));
require(path.join(ROOT, "PlayRead/app.js"));
const { scenes, categories, events, terms } = globalThis.PR_DATA;
const { preRow, upgrade } = globalThis.PR_PLAY;
const BD_TITLE = new Map(globalThis.BD_TERMS.map(t => [t.id, t.title]));
const scene = id => scenes.find(s => s.id === id);
const PEOPLE = ["P", "C", "1B", "2B", "SS", "3B", "LF", "CF", "RF", "MI", "R1", "R2", "R3", "BR"];
// app.js の PT と同じ名前（図で使える場所）
const PLACES = fs.readFileSync(path.join(ROOT, "PlayRead/app.js"), "utf8").match(/var PT = \{([\s\S]*?)\};/)[1].match(/'?([A-Za-z0-9]+)'?:\s*\[/g).map(s => s.replace(/['\s:[]/g, ""));

test("公開した場面と選択肢の id が変わっていない・消えていない", () => {
  // 前の版（v1）で公開した、場面ごとの「あなた」の選択肢
  const PUBLISHED = {
    "def-001": ["SS", ["double", "second", "first"]], "def-002": ["3B", ["third", "first", "second"]], "def-003": ["SS", ["home", "first"]],
    "run-001": ["R1", ["go", "half", "back"]], "run-002": ["R3", ["go", "stay"]], "run-003": ["R1", ["go", "stay"]],
    "pit-001": ["P", ["zone", "edge", "walk"]], "pit-002": ["P", ["zone", "away", "high"]], "pit-003": ["P", ["low", "mid", "high"]]
  };
  for (const [id, [pos, choices]] of Object.entries(PUBLISHED)) {
    assert.ok(scene(id), id);
    assert.equal(scene(id).primary, pos, id);
    for (const c of choices) assert.ok(scene(id).who[pos].choices.some(x => x[0] === c), `${id} ${c}`);
  }
  assert.equal(new Set(scenes.map(s => s.id)).size, scenes.length);
  for (const s of scenes) assert.match(s.id, /^(def|run|pit)-\d{3}$/);
});

test("場面の形がそろっていて、答えは1つ", () => {
  for (const s of scenes) {
    const at = s.id;
    assert.ok(categories.some(c => c.id === s.cat) && s.id.startsWith(s.cat + "-"), at);
    assert.ok(s.title && s.story && [0, 1, 2].includes(s.outs), at);
    assert.ok(s.runners.every(b => ["B1", "B2", "B3"].includes(b)), at);
    assert.ok(s.events.length && s.events.every(e => events.some(x => x.id === e)), at);
    assert.deepEqual([...s.order].sort(), Object.keys(s.who).sort(), `${at}：order と who`);
    assert.ok(s.who[s.primary], `${at}：primary`);
    if (s.ball) for (const p of s.ball) assert.ok(PLACES.includes(p), `${at} の打球 ${p}`);
    for (const [p, a] of Object.entries(s.at || {})) assert.ok(PEOPLE.includes(p) && PLACES.includes(a), `${at} at ${p}`);
    for (const [p, w] of Object.entries(s.who)) {
      assert.ok(PEOPLE.includes(p), `${at} ${p}`);
      if (/^R\d$/.test(p)) assert.ok(s.runners.includes("B" + p[1]), `${at}：走者 ${p} がいない`);
      assert.ok(w.to === null || PLACES.includes(w.to), `${at} ${p} の to`);
      assert.ok(w.choices.length >= 2 && w.choices.every(c => c[0] && c[1]), `${at} ${p}`);
      assert.equal(new Set(w.choices.map(c => c[0])).size, w.choices.length, `${at} ${p}`);
      assert.equal(w.choices.filter(c => c[0] === w.answer).length, 1, `${at} ${p}：答えが1つ`);
      assert.ok(w.pt && w.ng, `${at} ${p}`);
      if (s.cat === "pit" && p === "P") assert.ok(w.zone.length, `${at}：ねらう所`);
    }
    for (const r of s.sources) assert.ok(/^https:\/\//.test(r.url) && r.type && r.name && r.use, at);
    if (s.pre === false) assert.ok(s.preNote && s.preTerms.length, `${at}：立ち位置を出さない理由`);
  }
  // どの出来事にも場面がある。どの分野にも場面がある
  for (const e of events) assert.ok(scenes.some(s => s.events.includes(e.id)), e.id);
  for (const c of categories) assert.ok(scenes.some(s => s.cat === c.id), c.id);
});

test("用語の題名が BaseballDecode と同じで、リンク先の用語が実在する", () => {
  for (const [id, title] of Object.entries(terms)) assert.equal(title, BD_TITLE.get(id), id);
  const used = new Set();
  for (const s of scenes) for (const id of [...s.terms, ...(s.preTerms || [])]) used.add(id);
  for (const r of globalThis.BD_POSITIONING.rows) for (const id of r.terms) used.add(id);
  for (const id of used) assert.ok(terms[id], `${id} の題名が scenes.js の TERMS にない`);
});

test("スコアの書き方へのリンク先が TapScorebook に実在し、名前が同じ", () => {
  const { plays, cardText } = globalThis.TSB_DATA;
  const ids = new Set(plays.map(p => p.id));
  for (const s of scenes) {
    assert.ok(Array.isArray(s.tsb) && s.tsb.length, `${s.id}：スコアの書き方へのリンク`);
    for (const id of s.tsb) { assert.ok(ids.has(id), `${s.id} → ${id}`); assert.ok(globalThis.PR_DATA.tsb[id], `${id} の名前`); }
  }
  for (const [id, name] of Object.entries(globalThis.PR_DATA.tsb)) assert.equal(name, cardText[id][0], id);
});

test("打つ前の立ち位置を出す場面は、どの条件でも判断の表の行が1つ引ける", () => {
  for (const s of scenes) {
    if (s.pre === false) continue;
    for (const outs of [0, 1, 2]) for (const late of [false, true]) assert.ok(preRow(s.runners, outs, late), `${s.id} ${outs}アウト late=${late}`);
  }
  assert.equal(preRow(["B3", "B2"], 1, true).id, "pp-003");      // 走者の並びは問わない
  assert.equal(preRow([], 2, true).id, "pp-001");
  const keep = globalThis.BD_POSITIONING;
  delete globalThis.BD_POSITIONING;
  assert.equal(preRow(["B1"], 0, false), null);                  // 表が読めないとき
  globalThis.BD_POSITIONING = keep;
});

test("前の版の記録を、今の形に読みかえる", () => {
  const v1 = { v: 1, answers: { "def-001": "first", "run-002": "go", "pit-003": "low", "def-999": "x", "def-002": "nope" } };
  assert.deepEqual(upgrade(v1, scenes), { "def-001/SS": "first", "run-002/R3": "go", "pit-003/P": "low" });
  const v2 = { v: 2, answers: { "def-006/3B": "cut", "def-006/LF": "nope", "def-006/ZZ": "cut", "def-001/SS": "double" } };
  assert.deepEqual(upgrade(v2, scenes), { "def-006/3B": "cut", "def-001/SS": "double" });
  assert.deepEqual(upgrade({ v: 2, answers: [] }, scenes), {});
});

test("作った確率や、大リーグの得点の目安を書いていない", () => {
  const texts = JSON.stringify(scenes.map(s => ({ ...s, sources: [] })));
  assert.doesNotMatch(texts, /\d\.\d/);
  assert.doesNotMatch(texts, /\d+%|％|10回のうち/);
});

// 図の凡例と答えの図が、ことばと合っている（Issue #235 PR4 のレビュー）
// - 場面ごとに出すのは一部の人なので、凡例は「主な人の動き」（「全員の動き」とは書かない）
// - pit-001：捕手の正解は「低めの真ん中に構える」なので、投手のねらう所も低めだけ
test("図の凡例が「主な人の動き」で、pit-001 のねらう所が捕手の構えと合う", () => {
  const app = fs.readFileSync(path.join(ROOT, "PlayRead/app.js"), "utf8");
  assert.ok(!app.includes("全員の動き"), "app.js に「全員の動き」が残っている");
  assert.ok(app.includes('<i class="k-move"></i>主な人の動き</span>'), "凡例が「主な人の動き」");
  const s = scene("pit-001");
  assert.equal(s.who.C.answer, "middle");
  assert.deepEqual(s.who.P.zone, ["lm"]);
});

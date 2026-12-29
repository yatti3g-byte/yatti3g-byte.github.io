// PlayRead の場面データと、得点の目安の計算
import assert from "node:assert/strict";
import path from "node:path";
import { createRequire } from "node:module";
import { test } from "node:test";

const require = createRequire(import.meta.url);
const ROOT = path.resolve(process.cwd(), "../..");
require(path.join(ROOT, "PlayRead/data/scenes.js"));
require(path.join(ROOT, "PlayRead/app.js"));
const { scenes, categories, runs } = globalThis.PR_DATA;
const { endValue, border } = globalThis.PR_CALC;
const near = (a, b) => assert.ok(Math.abs(a - b) < 0.0006, `${a} と ${b}`);
const scene = id => scenes.find(s => s.id === id);
const value = (id, choice, n = 0) => endValue(scene(id).choices.find(c => c.id === choice).ends[n]);

test("公開した場面と選択肢の id が変わっていない・消えていない", () => {
  const PUBLISHED = {
    "def-001": ["double", "second", "first"], "def-002": ["third", "first", "second"], "def-003": ["home", "first"],
    "run-001": ["go", "half", "back"], "run-002": ["go", "stay"], "run-003": ["go", "stay"],
    "pit-001": ["zone", "edge", "walk"], "pit-002": ["zone", "away", "high"], "pit-003": ["low", "mid", "high"]
  };
  for (const [id, choices] of Object.entries(PUBLISHED)) {
    assert.ok(scene(id), id);
    for (const c of choices) assert.ok(scene(id).choices.some(x => x.id === c), `${id} ${c}`);
  }
  assert.equal(new Set(scenes.map(s => s.id)).size, scenes.length);
  for (const c of categories) assert.ok(scenes.filter(s => s.cat === c.id).length >= 3, c.id);
});

test("場面の形がそろっている", () => {
  for (const s of scenes) {
    const at = s.id;
    for (const k of ["title", "text", "ask", "rule", "tactic", "you"]) assert.ok(s[k], `${at} ${k}`);
    assert.ok(["clear", "depends"].includes(s.kind) && ["full", "part", "none"].includes(s.use), at);
    if (s.use !== "full") assert.ok(s.why, `${at}：目安を使わない理由`);
    assert.ok(s.words.length && s.sources.length, at);
    assert.equal(new Set(s.choices.map(c => c.id)).size, s.choices.length, at);
    // はっきり決まる場面は、おすすめが1つだけ
    if (s.kind === "clear") assert.equal(s.choices.filter(c => c.rate === "best").length, 1, at);
    for (const r of s.sources) assert.ok(/^https:\/\//.test(r.url) && r.type && r.name && r.use, at);
    for (const c of s.choices) {
      assert.ok(["best", "ok", "risk", "illegal"].includes(c.rate) && c.good && c.bad && c.ends.length, `${at} ${c.id}`);
      assert.equal(c.legal, c.rate !== "illegal", `${at} ${c.id}`);
      if (s.cat === "pit") assert.ok(c.zone.length, `${at} ${c.id}`);
      for (const e of c.ends) {
        assert.ok(e.name && e.text && Array.isArray(e.lines), `${at} ${c.id}`);
        if (e.after === "over" || e.after === null) continue;
        // アウトは減らない。走者＋入った点＋ふえたアウトは、はじめの走者＋打者（打席が終わらない盗塁などは打者なし）
        const added = e.after.outs - s.start.outs;
        assert.ok(added >= 0 && e.after.outs < 3, `${at} ${c.id} ${e.name}`);
        assert.ok(runs[e.after.bases.join("")], `${at} ${c.id} ${e.name}`);
        const total = e.after.bases.length + e.after.runs + added;
        assert.equal(total, s.start.bases.length + (at === "run-003" ? 0 : 1), `${at} ${c.id} ${e.name}：人数が合わない`);
      }
    }
  }
});

test("得点の目安と境目が、表からの計算と合う", () => {
  near(value("def-001", "double"), 0.095);
  near(value("def-001", "second"), 0.489);
  near(value("def-001", "first"), 0.644);
  near(value("def-001", "double", 2), 1.373);
  near(value("def-003", "first"), 1.095);
  near(value("run-002", "go"), 1.095);
  near(value("run-002", "stay"), 0.413);
  assert.equal(value("run-002", "go", 1), 0);
  near(value("pit-001", "walk"), 1.736);
  assert.equal(value("run-001", "go", 1), null);
  near(border(scene("def-003")), 0.309);
  near(border(scene("run-002")), 0.3772);
  near(border(scene("run-003")), 0.7127);
  assert.equal(border(scene("def-001")), null);
});

test("得点の目安の数字を、文に手で書いていない", () => {
  const texts = JSON.stringify(scenes.map(s => ({ ...s, sources: [] })));
  assert.doesNotMatch(texts, /\d\.\d/);
  assert.doesNotMatch(texts, /\d+%|％/);
});

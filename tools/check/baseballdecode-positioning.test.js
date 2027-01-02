// BaseballDecode の判断の表（data/positioning.js）。PlayRead もこの表を読む（Issue #222）
// - 公開した行の id が消えていない・重なっていない
// - 行の形（走者・アウト・状況・立ち位置の型・理由・根拠の用語）
// - 根拠の用語 id が BaseballDecode に実在する
// - 同じ条件に当てはまる行が2つない。表にある走者の組は、アウト0〜2と両方の状況をすべて引ける
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { test } from "node:test";

const require = createRequire(import.meta.url);
const ROOT = path.resolve(process.cwd(), "../..");
globalThis.window = globalThis;
const DATA = path.join(ROOT, "BaseballDecode/data");
for (const f of fs.readdirSync(DATA).filter(f => /^terms-.*\.js$/.test(f))) require(path.join(DATA, f));
require(path.join(DATA, "positioning.js"));
const TERMS = new Set(globalThis.BD_TERMS.map(t => t.id));
const { shapes, rows } = globalThis.BD_POSITIONING;

const PUBLISHED = ["pp-001", "pp-002", "pp-003", "pp-004", "pp-005", "pp-006", "pp-007", "pp-008", "pp-009",
  "pp-010", "pp-011", "pp-012", "pp-013", "pp-014", "pp-015", "pp-016", "pp-017", "pp-018"];
const key = r => [...r.runners].sort().join(",");

test("公開した行の id が消えていない・重なっていない", () => {
  for (const id of PUBLISHED) assert.ok(rows.some(r => r.id === id), id);
  assert.equal(new Set(rows.map(r => r.id)).size, rows.length);
  for (const r of rows) assert.match(r.id, /^pp-\d{3}$/);
});

test("行の形がそろっていて、根拠の用語が実在する", () => {
  for (const r of rows) {
    assert.ok(Array.isArray(r.runners) && r.runners.every(b => ["B1", "B2", "B3"].includes(b)), r.id);
    assert.equal(new Set(r.runners).size, r.runners.length, r.id);
    assert.ok(r.outs.length && r.outs.every(o => [0, 1, 2].includes(o)), r.id);
    assert.ok([true, false, null].includes(r.late), r.id);
    assert.ok(shapes.inf[r.inf] && shapes.of[r.of], r.id);
    assert.ok(typeof r.name === "string" && r.name, r.id);
    assert.ok(r.why.length >= 1 && r.why.every(w => typeof w === "string" && /。$|）$/.test(w)), r.id);
    assert.ok(r.terms.length, r.id);
    for (const t of r.terms) assert.ok(TERMS.has(t), `${r.id} の根拠 ${t} が BaseballDecode にない`);
  }
});

test("同じ条件の行は1つだけで、表にある走者の組はすべての条件を引ける", () => {
  for (const k of new Set(rows.map(key))) {
    for (const outs of [0, 1, 2]) for (const late of [false, true]) {
      const hit = rows.filter(r => key(r) === k && r.outs.includes(outs) && (r.late === null || r.late === late));
      assert.equal(hit.length, 1, `走者[${k}] ${outs}アウト late=${late}：${hit.map(r => r.id).join("、") || "なし"}`);
    }
  }
});

// 表にない走者の組（二塁だけ・一三塁）は、カードの案内文で「まだ表にありません」と知らせる（Issue #235 PR4、muse BD-01）。
// 行を足したら、この確認と案内文の両方を直す
test("表にない走者の組を、カードの案内文で知らせている", () => {
  const has = set => rows.some(r => [...r.runners].sort().join() === set);
  const app = fs.readFileSync(path.join(ROOT, "BaseballDecode/app.js"), "utf8");
  const lead = app.match(/lead\.textContent = '([^']*)'/)[1];
  assert.equal(has("B2"), false, "二塁だけの行を足したら、案内文を直す");
  assert.equal(has("B1,B3"), false, "一三塁の行を足したら、案内文を直す");
  assert.match(lead, /二塁だけ・一三塁の条件は、まだ表にありません。/);
});

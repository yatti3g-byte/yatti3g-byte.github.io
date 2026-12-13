import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const knowledgeSource = fs.readFileSync(path.join(__dirname, "..", "..", "shared", "knowledge.v1.js"), "utf8");
const storageSource = fs.readFileSync(path.join(__dirname, "..", "..", "shared", "storage.v1.js"), "utf8");

const TERMS = [
  { id: "bat-001", title: "腰を回せ", drill: { name: "クローズドリル", reps: "クローズ10回 ＋ 通常5回 × 2セット" } },
  { id: "pit-001", title: "壁を作れ", drill: { name: "タオルシャドー", reps: "10回 × 2セット" } },
  { id: "pit-002", title: "開くな", drill: { name: "セット静止", reps: "20球 × 2セット" } },
  { id: "run-001", title: "リード", drill: { name: "ダッシュ", reps: "5mダッシュ × 8本" } },
  { id: "run-002", title: "帰塁", drill: { name: "帰塁練習", reps: "6本" } },
  { id: "tac-001", title: "観察", drill: { name: "観察ドリル", reps: "1イニング（3アウト分）観察" } },
  { id: "fld-001", title: "正面で捕れ", drill: { name: "", reps: "10回" } },
  { title: "idなし", drill: { name: "名無しドリル", reps: "10回" } },
];

// vm の中で作られた配列・オブジェクトはプロトタイプが違うため、JSON 経由で比べる
function eq(actual, expected) {
  assert.deepEqual(JSON.parse(JSON.stringify(actual)), expected);
}

function createApi(options) {
  const opts = options || {};
  const store = new Map();
  const localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => { store.set(k, String(v)); },
    removeItem: (k) => { store.delete(k); },
  };
  const window = { localStorage, console };
  if (!opts.noTerms) window.DTKnowledgeTerms = JSON.parse(JSON.stringify(TERMS));
  const sandbox = { window, localStorage, console };
  vm.createContext(sandbox);
  if (opts.withStorage) vm.runInContext(storageSource, sandbox);
  vm.runInContext(knowledgeSource, sandbox);
  if (opts.storageAfter) vm.runInContext(storageSource, sandbox);
  return { api: window.DTKnowledge, window, store, localStorage };
}

test("データなしでも例外なく空・null を返す", () => {
  const { api } = createApi({ noTerms: true });
  eq(api.terms(), []);
  assert.equal(api.get("bat-001"), null);
  eq(api.withDrill(), []);
  eq(api.peekPreDrillsBridge(), []);
  eq(api.queueAddDrillsToCoachSync(["bat-001"]), { ok: false, count: 0, dropped: 0 });
});

test("terms() と get() は複製を返す", () => {
  const { api, window } = createApi();
  const list = api.terms();
  list[0].title = "書き換え";
  list[0].drill.name = "書き換え";
  assert.equal(window.DTKnowledgeTerms[0].title, "腰を回せ");
  const one = api.get("bat-001");
  one.drill.name = "書き換え";
  assert.equal(api.get("bat-001").drill.name, "クローズドリル");
  assert.equal(api.get("unknown-999"), null);
  assert.equal(api.get(null), null);
});

test("withDrill() は id のない項目とドリル名のない項目を除く", () => {
  const { api } = createApi();
  const ids = api.withDrill().map((t) => t.id);
  eq(ids, ["bat-001", "pit-001", "pit-002", "run-001", "run-002", "tac-001"]);
});

test("drillAsMenuItem：空のドリル名は null、minutes は推定と丸め", () => {
  const { api } = createApi();
  assert.equal(api.drillAsMenuItem(api.get("fld-001")), null);
  assert.equal(api.drillAsMenuItem(null), null);
  assert.equal(api.drillAsMenuItem({}), null);
  // 推定：量（回・球・本 × セット）で分ける
  assert.equal(api.drillAsMenuItem(api.get("run-002")).minutes, 5);   // 6本
  assert.equal(api.drillAsMenuItem(api.get("pit-001")).minutes, 10);  // 10回 × 2セット = 20
  assert.equal(api.drillAsMenuItem(api.get("pit-002")).minutes, 15);  // 20球 × 2セット = 40
  assert.equal(api.drillAsMenuItem(api.get("tac-001")).minutes, 10);  // 数が読めない
  // 指定した分数は整数化して0〜120に丸める
  assert.equal(api.drillAsMenuItem(api.get("pit-001"), 12.6).minutes, 13);
  assert.equal(api.drillAsMenuItem(api.get("pit-001"), -5).minutes, 0);
  assert.equal(api.drillAsMenuItem(api.get("pit-001"), 999).minutes, 120);
  assert.equal(api.drillAsMenuItem(api.get("pit-001"), NaN).minutes, 10);
  const item = api.drillAsMenuItem(api.get("pit-001"));
  assert.equal(item.name, "タオルシャドー");
  assert.equal(item.source, "baseballdecode");
  assert.equal(item.termId, "pit-001");
});

test("ブリッジ往復：peek は消さず、clear で消え、二重受け取りが起きない", () => {
  const { api, store } = createApi({ withStorage: true });
  eq(api.queueAddDrillsToCoachSync(["bat-001", "pit-001"]), { ok: true, count: 2, dropped: 0 });
  assert.ok(store.has("dugout-bridge-v1"));
  const first = api.peekPreDrillsBridge();
  eq(first.map((i) => i.termId), ["bat-001", "pit-001"]);
  eq(api.peekPreDrillsBridge().map((i) => i.termId), ["bat-001", "pit-001"]); // まだ消えていない
  api.clearBridge();
  eq(api.peekPreDrillsBridge(), []);
  assert.equal(store.has("dugout-bridge-v1"), false);
});

test("consumePreDrillsBridge は読んで消す", () => {
  const { api } = createApi();
  api.queueAddDrillsToCoachSync(["pit-001"]);
  assert.equal(api.consumePreDrillsBridge().length, 1);
  eq(api.consumePreDrillsBridge(), []);
});

test("配列でない引数でも例外にならない", () => {
  const { api } = createApi();
  for (const bad of ["bat-001", null, undefined, 42, { id: "bat-001" }]) {
    eq(api.queueAddDrillsToCoachSync(bad), { ok: false, count: 0, dropped: 0 });
  }
});

test("重複を除き、上限4件を超えた分は dropped に入る", () => {
  const { api } = createApi();
  const result = api.queueAddDrillsToCoachSync(
    ["bat-001", "bat-001", "pit-001", "pit-002", "run-001", "run-002", "tac-001", "unknown-999"]);
  eq(result, { ok: true, count: 4, dropped: 2 });
  eq(api.peekPreDrillsBridge().map((i) => i.termId),
    ["bat-001", "pit-001", "pit-002", "run-001"]);
});

test("期限切れ（30分超・未来の時刻）は消して受け取らない", () => {
  for (const at of [Date.now() - 31 * 60 * 1000, Date.now() + 24 * 60 * 60 * 1000]) {
    const { api, store } = createApi();
    store.set("dugout-bridge-v1", JSON.stringify({ at, v: 1, type: "add-pre-drills", ids: ["bat-001"] }));
    eq(api.peekPreDrillsBridge(), []);
    assert.equal(store.has("dugout-bridge-v1"), false);
  }
});

test("壊れたJSON・未知の版・壊れた形は消して受け取らない", () => {
  const bodies = [
    "{壊れた",
    JSON.stringify({ at: Date.now(), v: 99, type: "add-pre-drills", ids: ["bat-001"] }),
    JSON.stringify({ at: Date.now(), v: 1, type: "別の種類", ids: ["bat-001"] }),
    JSON.stringify({ at: Date.now(), v: 1, type: "add-pre-drills", ids: "bat-001" }),
    JSON.stringify({ v: 1, type: "add-pre-drills", ids: ["bat-001"] }),
  ];
  for (const body of bodies) {
    const { api, store } = createApi({ withStorage: true });
    store.set("dugout-bridge-v1", body);
    eq(api.peekPreDrillsBridge(), []);
    assert.equal(store.has("dugout-bridge-v1"), false);
  }
});

test("storage 部品なしの予備でも往復できる", () => {
  const { api, store } = createApi(); // DTStorage なし
  assert.equal(api.queueAddDrillsToCoachSync(["run-001"]).ok, true);
  assert.ok(store.has("dugout-bridge-v1"));
  eq(api.consumePreDrillsBridge().map((i) => i.termId), ["run-001"]);
});

test("storage 部品が後から読み込まれても壊れない", () => {
  const { api } = createApi({ storageAfter: true });
  assert.equal(api.queueAddDrillsToCoachSync(["run-002"]).ok, true);
  eq(api.consumePreDrillsBridge().map((i) => i.termId), ["run-002"]);
});

test("保存が使えなくても例外にならない", () => {
  const { api, window } = createApi({ withStorage: true });
  window.localStorage = {
    getItem: () => { throw new Error("使えない"); },
    setItem: () => { throw new Error("使えない"); },
    removeItem: () => { throw new Error("使えない"); },
  };
  eq(api.queueAddDrillsToCoachSync(["bat-001"]), { ok: false, count: 0, dropped: 0 });
  eq(api.peekPreDrillsBridge(), []);
  assert.equal(api.clearBridge(), false);
});

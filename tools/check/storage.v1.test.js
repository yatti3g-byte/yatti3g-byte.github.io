import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const source = fs.readFileSync(path.join(__dirname, "..", "..", "shared", "storage.v1.js"), "utf8");
const plain = function (value) { return JSON.parse(JSON.stringify(value)); };

function createStorage(initial) {
  const values = new Map(Object.entries(initial || {}));
  return {
    values: values,
    failSet: false,
    failGet: false,
    failRemove: false,
    getItem: function (key) {
      if (this.failGet) throw new Error("storage unavailable");
      return values.has(key) ? values.get(key) : null;
    },
    setItem: function (key, value) {
      if (this.failSet) throw new Error("quota exceeded");
      values.set(String(key), String(value));
    },
    removeItem: function (key) {
      if (this.failRemove) throw new Error("remove failed");
      values.delete(key);
    }
  };
}

function createApi(storage) {
  const errors = [];
  const window = {
    localStorage: storage,
    console: { error: function (message) { errors.push(message); } }
  };
  vm.runInNewContext(source, { window: window });
  return { api: window.DTStorage, errors: errors };
}

test("read returns missing, parsed values, and broken raw data without changing it", function () {
  const storage = createStorage({
    "tapscorebook_ok": JSON.stringify({ style: "waseda" }),
    "tapscorebook_bad-json": "{bad",
    "tapscorebook_bad-value": JSON.stringify({ style: "other" })
  });
  const scoped = createApi(storage).api.scope("tapscorebook_");

  assert.deepEqual(plain(scoped.read("tapscorebook_missing")), { ok: false, reason: "missing", raw: null });
  const valid = scoped.read("tapscorebook_ok", { validate: function (value) { return value.style === "waseda"; } });
  assert.equal(valid.ok, true);
  assert.equal(valid.value.style, "waseda");
  assert.deepEqual(plain(scoped.read("tapscorebook_bad-json")), { ok: false, reason: "broken", raw: "{bad" });
  assert.deepEqual(plain(scoped.read("tapscorebook_bad-value", { validate: function (value) { return value.style === "waseda"; } })), {
    ok: false,
    reason: "broken",
    raw: "{\"style\":\"other\"}"
  });
  assert.equal(storage.getItem("tapscorebook_bad-json"), "{bad");
  assert.equal(storage.getItem("tapscorebook_bad-value"), "{\"style\":\"other\"}");
});

test("read and write report unavailable storage without throwing", function () {
  const storage = createStorage();
  storage.failGet = true;
  const scoped = createApi(storage).api.scope("tapscorebook_");
  assert.deepEqual(plain(scoped.read("tapscorebook_style")), { ok: false, reason: "unavailable", raw: null });
  assert.equal(scoped.write("tapscorebook_style", "waseda"), false);
  storage.failGet = false;
  storage.failSet = true;
  assert.equal(scoped.write("tapscorebook_style", "keio"), false);
});

test("write JSON-serializes and verifies the stored value; remove verifies deletion", function () {
  const storage = createStorage();
  const scoped = createApi(storage).api.scope("tapscorebook_");
  assert.equal(scoped.write("tapscorebook_style", "keio"), true);
  assert.equal(storage.getItem("tapscorebook_style"), "\"keio\"");
  assert.equal(scoped.remove("tapscorebook_style"), true);
  assert.equal(storage.getItem("tapscorebook_style"), null);
  storage.failRemove = true;
  assert.equal(scoped.remove("tapscorebook_style"), false);
});

test("keys outside the scope fail and are reported", function () {
  const storage = createStorage({ "other-key": "\"keep\"" });
  const created = createApi(storage);
  const scoped = created.api.scope("tapscorebook_");
  assert.deepEqual(plain(scoped.read("other-key")), { ok: false, reason: "unavailable", raw: null });
  assert.equal(scoped.write("other-key", "changed"), false);
  assert.equal(scoped.remove("other-key"), false);
  assert.equal(scoped.migrate("legacy-key", "other-key"), "failed");
  assert.equal(storage.getItem("other-key"), "\"keep\"");
  assert.equal(created.errors.length, 4);
});

test("migrate handles missing, moved, identical, and conflicting values", function () {
  const storage = createStorage({
    "legacy-style": "\"waseda\"",
    "legacy-style.bak": "\"backup\"",
    "legacy-same": "\"keio\"",
    "tapscorebook_same": "\"keio\"",
    "old-favs": "[\"a\"]",
    "tapscorebook_favs": "[\"b\"]"
  });
  const scoped = createApi(storage).api.scope("tapscorebook_");
  assert.equal(scoped.migrate("missing", "tapscorebook_missing"), "none");
  assert.equal(scoped.migrate("legacy-style", "tapscorebook_style"), "moved");
  assert.equal(storage.getItem("legacy-style"), null);
  assert.equal(storage.getItem("tapscorebook_style"), "\"waseda\"");
  assert.equal(storage.getItem("legacy-style.bak"), "\"backup\"");
  assert.equal(scoped.migrate("legacy-same", "tapscorebook_same"), "moved");
  assert.equal(storage.getItem("legacy-same"), null);
  assert.equal(scoped.migrate("old-favs", "tapscorebook_favs"), "conflict");
  assert.equal(storage.getItem("old-favs"), "[\"a\"]");
  assert.equal(storage.getItem("tapscorebook_favs"), "[\"b\"]");
});

test("migrate keeps the old value when writing the new key fails", function () {
  const storage = createStorage({ "legacy-style": "\"waseda\"" });
  storage.failSet = true;
  const scoped = createApi(storage).api.scope("tapscorebook_");
  assert.equal(scoped.migrate("legacy-style", "tapscorebook_style"), "failed");
  assert.equal(storage.getItem("legacy-style"), "\"waseda\"");
  assert.equal(storage.getItem("tapscorebook_style"), null);
});

test("message provides Japanese, English, and Spanish text", function () {
  const api = createApi(createStorage()).api;
  assert.equal(api.message("saveFailed", "ja"), "保存できませんでした。端末の空き容量か、プライベートブラウズでないかを確かめてください。");
  assert.match(api.message("broken", "en"), /could not be read/i);
  assert.match(api.message("conflict", "es"), /ubicación anterior/i);
  assert.equal(typeof api.message("unknown", "unknown"), "string");
  assert.equal(api.message({ toString: function () { throw new Error("invalid kind"); } }, { toString: function () { throw new Error("invalid language"); } }), api.message("unavailable", "ja"));
});

test("TapScorebook keeps working without the shared storage module", function () {
  const __filename = fileURLToPath(import.meta.url);
  // 本体のページと、そこから分けたプログラム（app.js）を合わせて見る
  const html = ["index.html", "app.js"].map(f => fs.readFileSync(path.join(path.dirname(__filename), "..", "..", "TapScorebook", f), "utf8")).join("\n");
  assert.match(html, /if \(window\.DTStorage && typeof window\.DTStorage\.scope === "function"\)/);
  assert.match(html, /storageUnavailable = true/);
  assert.match(html, /この端末では設定を保存できません。/);
  assert.match(html, /保存した設定を読めなかったため、初めの状態で表示しています。/);
  assert.doesNotMatch(html, /showToast\(window\.DTStorage\.message\("broken", "ja"\)\)/);
});

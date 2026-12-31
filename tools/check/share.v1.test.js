import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const source = fs.readFileSync(path.join(__dirname, "..", "..", "shared", "share.v1.js"), "utf8");

function createApi(options) {
  const opts = options || {};
  const created = [];
  const selection = {
    ranges: [],
    removeAllRanges: function () { this.ranges = []; },
    addRange: function (range) { this.ranges.push(range); }
  };
  const body = {
    children: [],
    appendChild: function (el) { el.parentNode = this; this.children.push(el); },
    removeChild: function (el) {
      el.parentNode = null;
      this.children = this.children.filter(function (child) { return child !== el; });
    }
  };
  const document = {
    body: body,
    createElement: function (tag) {
      const el = {
        tagName: tag,
        value: "",
        style: {},
        attributes: {},
        parentNode: null,
        selected: false,
        setAttribute: function (name, value) { this.attributes[name] = value; },
        select: function () { this.selected = true; },
        setSelectionRange: function (start, end) { this.selectionRange = [start, end]; }
      };
      created.push(el);
      return el;
    },
    createRange: function () {
      return {
        element: null,
        selectNodeContents: function (el) { this.element = el; }
      };
    },
    execCommand: function () {
      if (opts.execThrows) throw new Error("execCommand failed");
      return opts.execResult !== false;
    }
  };
  const window = {
    navigator: opts.navigator || {},
    isSecureContext: opts.secure !== false,
    document: document,
    getSelection: function () { return selection; }
  };
  vm.runInNewContext(source, { window: window });
  return { api: window.DTShare, created: created, body: body, selection: selection };
}

test("copy uses clipboard.writeText in a secure context", async function () {
  const written = [];
  const created = createApi({
    navigator: { clipboard: { writeText: function (text) { written.push(text); return Promise.resolve(); } } }
  });
  assert.equal(await created.api.copy("https://example.com/#play"), true);
  assert.deepEqual(written, ["https://example.com/#play"]);
  assert.equal(created.created.length, 0);
});

test("copy calls clipboard.writeText synchronously, without waiting for a microtask", async function () {
  const written = [];
  const created = createApi({
    navigator: { clipboard: { writeText: function (text) { written.push(text); return Promise.resolve(); } } }
  });
  const result = created.api.copy("text");
  // await も microtask も待たず、その場で呼ばれていること
  // （アプリが copy のすぐあとに share を呼んだとき、書きこみが先に始まるように）
  assert.deepEqual(written, ["text"]);
  assert.equal(await result, true);
});

test("copy falls back to a textarea when clipboard.writeText throws synchronously", async function () {
  const created = createApi({
    navigator: { clipboard: { writeText: function () { throw new Error("denied"); } } }
  });
  assert.equal(await created.api.copy("text"), true);
  assert.equal(created.created.length, 1);
  assert.equal(created.created[0].value, "text");
  assert.equal(created.body.children.length, 0);
});

test("copy falls back to a hidden textarea when the context is not secure", async function () {
  const written = [];
  const created = createApi({
    secure: false,
    navigator: { clipboard: { writeText: function (text) { written.push(text); return Promise.resolve(); } } }
  });
  assert.equal(await created.api.copy("タイトル\nhttps://example.com/"), true);
  assert.deepEqual(written, []);
  assert.equal(created.created.length, 1);
  assert.equal(created.created[0].value, "タイトル\nhttps://example.com/");
  assert.equal(created.created[0].selected, true);
  assert.equal(created.body.children.length, 0);
});

test("copy falls back to a textarea when clipboard writing fails", async function () {
  const created = createApi({
    navigator: { clipboard: { writeText: function () { return Promise.reject(new Error("denied")); } } }
  });
  assert.equal(await created.api.copy("text"), true);
  assert.equal(created.created.length, 1);
  assert.equal(created.body.children.length, 0);
});

test("copy returns false and selects fallbackElement when every method fails", async function () {
  const created = createApi({
    navigator: { clipboard: { writeText: function () { return Promise.reject(new Error("denied")); } } },
    execResult: false
  });
  const box = { textContent: "タイトル\nhttps://example.com/" };
  assert.equal(await created.api.copy("タイトル\nhttps://example.com/", { fallbackElement: box }), false);
  assert.equal(created.selection.ranges.length, 1);
  assert.equal(created.selection.ranges[0].element, box);
  assert.equal(created.body.children.length, 0);
});

test("copy returns false without throwing when execCommand throws", async function () {
  const created = createApi({ navigator: {}, execThrows: true });
  const input = {
    value: "text",
    focused: false,
    selected: false,
    focus: function () { this.focused = true; },
    select: function () { this.selected = true; },
    setSelectionRange: function (start, end) { this.selectionRange = [start, end]; }
  };
  assert.equal(await created.api.copy("text", { fallbackElement: input }), false);
  assert.equal(input.focused, true);
  assert.equal(input.selected, true);
  assert.deepEqual(input.selectionRange, [0, 4]);
  assert.equal(await created.api.copy(null), false);
  assert.equal(await created.api.copy({ toString: function () { throw new Error("invalid"); } }), false);
});

test("share resolves shared and passes title and url unchanged", async function () {
  const calls = [];
  const created = createApi({
    navigator: { share: function (data) { calls.push(data); return Promise.resolve(); } }
  });
  assert.equal(await created.api.share({ title: "プレー名", url: "https://example.com/#play" }), "shared");
  assert.equal(calls.length, 1);
  assert.deepEqual(Object.keys(calls[0]).sort(), ["title", "url"]);
  assert.equal(calls[0].title, "プレー名");
  assert.equal(calls[0].url, "https://example.com/#play");
});

test("share resolves unsupported when navigator.share is missing", async function () {
  const created = createApi({ navigator: {} });
  assert.equal(await created.api.share({ title: "t", url: "https://example.com/" }), "unsupported");
  assert.equal(await created.api.share(null), "unsupported");
  assert.equal(await created.api.share({ files: [] }), "unsupported");
});

test("share resolves cancelled for AbortError and failed for other errors", async function () {
  const abort = new Error("closed");
  abort.name = "AbortError";
  const rejected = createApi({ navigator: { share: function () { return Promise.reject(abort); } } });
  assert.equal(await rejected.api.share({ url: "https://example.com/" }), "cancelled");

  const thrown = createApi({ navigator: { share: function () { throw abort; } } });
  assert.equal(await thrown.api.share({ url: "https://example.com/" }), "cancelled");

  const denied = new Error("not allowed in iframe");
  denied.name = "NotAllowedError";
  const failed = createApi({ navigator: { share: function () { return Promise.reject(denied); } } });
  assert.equal(await failed.api.share({ url: "https://example.com/" }), "failed");

  const syncFailed = createApi({ navigator: { share: function () { throw denied; } } });
  assert.equal(await syncFailed.api.share({ url: "https://example.com/" }), "failed");
});

test("share resolves unsupported when files cannot be shared", async function () {
  const calls = [];
  const files = [{ name: "photo.jpg" }];
  const cannot = createApi({
    navigator: {
      canShare: function () { return false; },
      share: function (data) { calls.push(data); return Promise.resolve(); }
    }
  });
  assert.equal(await cannot.api.share({ files: files }), "unsupported");
  assert.equal(calls.length, 0);

  const noCanShare = createApi({
    navigator: { share: function (data) { calls.push(data); return Promise.resolve(); } }
  });
  assert.equal(await noCanShare.api.share({ files: files }), "unsupported");
  assert.equal(calls.length, 0);
});

test("share passes files unchanged when they can be shared", async function () {
  const calls = [];
  const files = [{ name: "a.jpg" }, { name: "b.jpg" }];
  const created = createApi({
    navigator: {
      canShare: function (data) { return data.files === files; },
      share: function (data) { calls.push(data); return Promise.resolve(); }
    }
  });
  assert.equal(await created.api.share({ files: files }), "shared");
  assert.equal(calls[0].files, files);

  // 空の files は「ファイルなし」として扱い、ほかの項目だけを渡す
  assert.equal(await created.api.share({ url: "https://example.com/", files: [] }), "shared");
  assert.deepEqual(Object.keys(calls[1]), ["url"]);
});

test("canShareFiles reports file sharing support without throwing", function () {
  const files = [{ name: "photo.jpg" }];
  const yes = createApi({ navigator: { canShare: function () { return true; } } });
  assert.equal(yes.api.canShareFiles(files), true);
  const no = createApi({ navigator: { canShare: function () { return false; } } });
  assert.equal(no.api.canShareFiles(files), false);
  const missing = createApi({ navigator: {} });
  assert.equal(missing.api.canShareFiles(files), false);
  assert.equal(yes.api.canShareFiles([]), false);
  assert.equal(yes.api.canShareFiles(null), false);
  const throwing = createApi({ navigator: { canShare: function () { throw new Error("invalid"); } } });
  assert.equal(throwing.api.canShareFiles(files), false);
});

test("message provides Japanese, English, and Spanish text", function () {
  const api = createApi().api;
  assert.equal(api.message("copied", "ja"), "コピーしました");
  assert.equal(api.message("copyFailed", "ja"), "コピーできませんでした。文字を長押ししてコピーしてください。");
  assert.equal(api.message("shareFailed", "ja"), "送れませんでした。もう一度お試しください。");
  assert.equal(api.message("unsupported", "ja"), "この端末では共有できません。コピーして貼り付けてください。");
  for (const lang of ["ja", "en", "es"]) {
    for (const kind of ["copied", "copyFailed", "shareFailed", "unsupported"]) {
      assert.equal(typeof api.message(kind, lang), "string");
      assert.ok(api.message(kind, lang).length > 0);
    }
  }
  assert.match(api.message("copied", "en"), /copied/i);
  assert.match(api.message("shareFailed", "es"), /no se pudo enviar/i);
  assert.equal(api.message("unknown", "unknown"), api.message("unsupported", "ja"));
  assert.equal(
    api.message({ toString: function () { throw new Error("invalid kind"); } },
      { toString: function () { throw new Error("invalid language"); } }),
    api.message("unsupported", "ja"));
});

test("TapScorebook and ShotFind load share.v1.js and keep their fallback code", function () {
  const root = path.join(__dirname, "..", "..");
  // 本体のページと、そこから分けたプログラム（app.js）を合わせて見る
  const tapScorebook = ["index.html", "app.js"].map(f => fs.readFileSync(path.join(root, "TapScorebook", f), "utf8")).join("\n");
  assert.match(tapScorebook, /<script src="\/shared\/share\.v1\.js"><\/script>/);
  assert.match(tapScorebook, /window\.DTShare\.share\(\{ title: play\.title, url: url \}\)/);
  assert.match(tapScorebook, /window\.DTShare\.copy\(all, \{ fallbackElement: box \}\)/);
  assert.match(tapScorebook, /function copyText\(text\)/);
  assert.match(tapScorebook, /navigator\.share\(\{ title: play\.title, url: url \}\)/);
  assert.match(tapScorebook, /リンクをコピーしました。LINEなどに貼り付けて送れます。/);

  const shotFind = fs.readFileSync(path.join(root, "ShotFind", "index.html"), "utf8");
  assert.match(shotFind, /<script src="\/shared\/share\.v1\.js"><\/script>/);
  assert.match(shotFind, /window\.DTShare\.share\(\{ files \}\)/);
  assert.match(shotFind, /window\.DTShare\.message\('shareFailed', 'ja'\)/);
  assert.match(shotFind, /navigator\.canShare && navigator\.canShare\(\{ files \}\)/);
  assert.doesNotMatch(shotFind, /送れませんでした：' \+ err\.message/);
});

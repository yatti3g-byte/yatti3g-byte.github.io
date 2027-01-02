// アプリ台帳の確認（apps.mjs）が、ずれを見つけることを確かめる。
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { checkApps, checkAppsLive } from "./apps.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const real = JSON.parse(fs.readFileSync(path.join(ROOT, "apps.json"), "utf8"));
const NAV = real.apps.filter(a => a.series === "studydesk")
  .map(a => `    { id: "${a.id}", name: "${a.name}", desc: "${a.tagline}", path: "${a.url.ja.replace("/ThinkTrace/", "")}" },`).join("\n");
const nav = `  const APPS = [\n${NAV}\n  ];`;

// 確認に使うファイルだけを写した、仮のリポジトリを作る
function sandbox(t, { edit = d => d, files = {} } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "apps-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const put = (f, s) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), s); };
  for (const f of ["DUGOUTTOOLS.md", "CLAUDE.md", "shared/series.js", ".claude/rules/dugouttools.md"]) put(f, fs.readFileSync(path.join(ROOT, f), "utf8"));
  for (const a of real.apps) if (a.repo === "yatti3g-byte.github.io") for (const u of Object.values(a.url)) put(`${u.slice(1)}index.html`, "");
  for (const s of real.series) if (s.page) put(`${s.page.slice(1)}index.html`, "");
  const data = structuredClone(real);
  put("apps.json", JSON.stringify(edit(data) || data, null, 2));
  for (const [f, fn] of Object.entries(files)) put(f, fn(fs.existsSync(path.join(dir, f)) ? fs.readFileSync(path.join(dir, f), "utf8") : ""));
  return dir;
}
const app = (d, id) => d.apps.find(a => a.id === id);
const msgs = dir => checkApps(dir).findings.map(f => f.msg).join("\n");

test("今の台帳に失敗がなく、22本ある", () => {
  const { apps, findings } = checkApps(ROOT);
  assert.deepEqual(findings, []);
  assert.equal(apps.length, 22);
});

const cases = [
  ["一言説明のずれ", { edit: d => { app(d, "tapscore").tagline = "ちがう説明"; } }, /TapScore の一言説明が DUGOUTTOOLS\.md §2 とちがいます/],
  ["series.js だけのずれ", { files: { "shared/series.js": s => s.replace("1球ずつタップして、試合のスコアを記録する", "ちがう説明") } }, /一言説明が shared\/series\.js とちがいます/],
  ["短い形のずれ", { files: { "shared/series.js": s => s.replace("en: 'Pitch counter'", "en: 'Pitch count'") } }, /PitchCount の一言説明の短い形が、DUGOUTTOOLS\.md §2 と shared\/series\.js でちがいます/],
  ["言語の足し忘れ", { edit: d => { delete app(d, "pitchcount").url.en; } }, /PitchCount の URL・言語が/],
  ["DugoutTools のアプリの抜け", { edit: d => { d.apps = d.apps.filter(a => a.id !== "shotfind"); } }, /ShotFind が台帳にありません[\s\S]*フォルダ ShotFind\/ が台帳にありません/],
  ["原本にないアプリ", { edit: d => { app(d, "geodrill").series = "dugouttools"; app(d, "geodrill").category = "baseball"; } }, /GeoDrill が DUGOUTTOOLS\.md §2 にありません/],
  ["並び順", { edit: d => { d.apps.unshift(d.apps.splice(1, 1)[0]); } }, /並び順が/],
  ["新しいフォルダの足し忘れ", { files: { "NewApp/index.html": () => "" } }, /フォルダ NewApp\/ が台帳にありません/],
  ["シリーズの専用ページの書き忘れ", { edit: d => { delete d.series[0].page; } }, /フォルダ DugoutTools\/ が台帳にありません/],
  ["シリーズの専用ページがない", { edit: d => { d.series[0].page = "/Nothing/"; } }, /DugoutTools の専用ページがありません：\/Nothing\//],
  ["シリーズの専用ページの形", { edit: d => { d.series[0].page = "DugoutTools"; } }, /専用ページは \/フォルダ\/ の形で書きます/],
  ["シリーズの専用ページとアプリの重なり", { edit: d => { d.series[0].page = "/TapScore/"; } }, /アプリと重なっています：\/TapScore\//],
  ["項目の抜け", { edit: d => { delete app(d, "linkchain").audience; } }, /LinkChain に項目がありません：audience/],
  ["分類のまちがい", { edit: d => { app(d, "taprhythm").category = "health"; } }, /TapRhythm の分類がまちがっています/],
  ["シリーズと分類の食いちがい", { edit: d => { app(d, "thinktrace").category = "play"; } }, /シリーズの分類とちがいます/],
  ["URL の重複", { edit: d => { app(d, "geodrill").url.ja = "/LinkChain/"; } }, /url が重なっています/],
  ["URL の形", { edit: d => { app(d, "geodrill").url.ja = "/GeoDrill"; } }, /の形で書きます/],
  ["AI 向けの対応表の抜け", { files: { "CLAUDE.md": s => s.replace("`CoachSync/`", "") } }, /CLAUDE\.md の「先に読むもの」に CoachSync\/ がありません/],
  ["読み込みルールの抜け", { files: { ".claude/rules/dugouttools.md": s => s.replace('"ShotFind/**"', "") } }, /ShotFind\/\*\* がありません/],
  ["JSON のこわれ", { files: { "apps.json": () => "{" } }, /台帳を読めません/],
];
for (const [name, opt, re] of cases) test(`見つける：${name}`, t => assert.match(msgs(sandbox(t, opt)), re));

const reply = (status, body = "") => ({ status, ok: status === 200, text: async () => body });
const live = get => checkAppsLive(ROOT, real.apps, get);

test("公開中のページ：そろっていれば何も出ない", async () => {
  assert.deepEqual(await live(async u => reply(200, u.endsWith(".js") ? nav : "")), []);
});
test("公開中のページ：404 は失敗", async () => {
  const f = await live(async u => u.endsWith("/GeoDrill/") ? reply(404) : reply(200, nav));
  assert.deepEqual(f.map(x => x.level), ["fail"]);
  assert.match(f[0].msg, /GeoDrill のリンク先がありません/);
});
test("公開中のページ：StudyDesk の説明のずれは警告", async () => {
  const f = await live(async () => reply(200, nav.replace("1回3文ずつ", "1回5文ずつ")));
  assert.deepEqual(f.map(x => x.level), ["warn"]);
  assert.match(f[0].msg, /ThreeStep の一言説明が/);
});
test("公開中のページ：つながらないときは警告だけ", async () => {
  const f = await live(async () => { throw new Error("offline"); });
  assert.ok(f.length > 0 && f.every(x => x.level === "warn"));
});

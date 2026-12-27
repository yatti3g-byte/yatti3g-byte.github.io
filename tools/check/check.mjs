// DugoutTools のリリース前の確認（DUGOUTTOOLS.md §9）を自動で行う
//
//   cd tools/check && npm ci && npm run check
//   npm run check -- --page=/TapScore/     … 1ページだけ（何度でも指定できる）
//   npm run check -- --no-pages            … コードの確認だけ
//
// 結果は画面と tools/check/report.md に出す。GitHub Actions では、まとめ（Job summary）にも出す。
// 失敗が1つでもあれば終了コード 1。例外は allow.json に理由つきで書く。
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";
import { checkCode, readPrefixes } from "./code.mjs";
import { checkApps, checkAppsLive } from "./apps.mjs";
import { checkPages, pagesFromSitemap, VIEWS } from "./pages.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
const args = process.argv.slice(2);
const only = args.filter(a => a.startsWith("--page=")).map(a => a.slice(7));
const doPages = !args.includes("--no-pages");
const doCode = !args.includes("--no-code");

const PAGE_CHECKS = [
  ["console", "コンソール"], ["overflow", "はみ出し"], ["links", "リンク"], ["head", "head"],
  ["footer", "フッター"], ["contrast", "コントラスト"], ["storage-run", "保存キー（実行時）"], ["tap", "押す所 44px（警告）"],
];
const CODE_CHECKS = [
  ["integrity", "integrity"], ["tracking", "解析・広告"], ["iso-date", "toISOString の日付"],
  ["storage-key", "保存キー"], ["try", "try の外（警告）"],
];

const APP_CHECKS = [["apps", "アプリ台帳"]];

// ---- 例外（allow.json） ----
const allow = JSON.parse(fs.readFileSync(path.join(HERE, "allow.json"), "utf8"));
for (const a of [...(allow.allow || []), ...(allow.contrastExclude || [])]) {
  if (!a.reason || !String(a.reason).trim()) { console.error("allow.json：理由（reason）のない例外があります", a); process.exit(2); }
}
const used = new Set();
function allowed(f) {
  const i = (allow.allow || []).findIndex(a =>
    a.check === f.check &&
    (!a.page || a.page === f.page) && (!a.file || a.file === f.file) &&
    (!a.view || (f.view || "").includes(a.view)) && (!a.match || f.msg.includes(a.match)));
  if (i >= 0) { used.add(i); f.reason = allow.allow[i].reason; return true; }
  return false;
}

// ---- 実行 ----
let pageFindings = [], codeFindings = [], appFindings = [], apps = [], files = [], pages = [];
const prefixes = readPrefixes(ROOT);
if (doCode) {
  ({ findings: codeFindings, files } = checkCode(ROOT));
  ({ findings: appFindings, apps } = checkApps(ROOT));
  if (doPages && !only.length) appFindings.push(...await checkAppsLive(ROOT, apps)); // 公開中のページを見る
}
if (doPages) {
  pages = pagesFromSitemap(ROOT).filter(p => !only.length || only.includes(p.path));
  const server = await startServer(ROOT);
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch();
  try {
    pageFindings = await checkPages(browser, { origin, root: ROOT, pages, allow, prefixes });
  } finally {
    await browser.close();
    server.close();
  }
}
// 4つの表示で同じものは1件にまとめる
{
  const m = new Map();
  for (const f of pageFindings) {
    const k = `${f.level}|${f.check}|${f.page}|${f.msg}`;
    if (!m.has(k)) m.set(k, { ...f, views: [] });
    if (f.view) m.get(k).views.push(f.view);
  }
  pageFindings = [...m.values()].map(f => ({ ...f, view: f.views.length === VIEWS.length ? "すべての表示" : f.views.join("・") }));
}
const all = [...pageFindings, ...codeFindings, ...appFindings];
for (const f of all) f.allowed = f.level !== "info" && allowed(f);
const fails = all.filter(f => f.level === "fail" && !f.allowed);
const warns = all.filter(f => f.level === "warn" && !f.allowed);
const excused = all.filter(f => f.allowed && f.level !== "info");
const unused = (allow.allow || []).filter((a, i) => !used.has(i) && (doPages || !a.page) && (doCode || !a.file) && !only.length);

// ---- まとめ（Markdown） ----
const cell = list => {
  const f = list.filter(x => x.level === "fail" && !x.allowed).length;
  const w = list.filter(x => x.level === "warn" && !x.allowed).length;
  const e = list.filter(x => x.allowed).length;
  return (f ? `❌ ${f}` : w ? `⚠️ ${w}` : "✅") + (e ? `（例外 ${e}）` : "");
};
const md = [];
md.push("## リリース前の確認（自動）", "");
md.push(fails.length ? `**❌ 失敗 ${fails.length} 件**（マージしない）` : "**✅ 失敗なし**",
  `／⚠️ 警告 ${warns.length} 件／例外で除いたもの ${excused.length} 件`, "");
if (doPages) {
  md.push(`### ページ（${pages.length} ページ × ${VIEWS.map(v => v.label).join("・")}）`, "");
  md.push(`| ページ | ${PAGE_CHECKS.map(c => c[1]).join(" | ")} |`, `|---|${PAGE_CHECKS.map(() => "---").join("|")}|`);
  for (const p of pages) {
    md.push(`| \`${p.path}\` | ${PAGE_CHECKS.map(([id]) => id === "footer" && p.path === "/" ? "—" : cell(pageFindings.filter(f => f.page === p.path && f.check === id))).join(" | ")} |`);
  }
  md.push("");
}
if (doCode) {
  md.push(`### コード（${files.length} ファイル）`, "");
  md.push(`| ファイル | ${CODE_CHECKS.map(c => c[1]).join(" | ")} |`, `|---|${CODE_CHECKS.map(() => "---").join("|")}|`);
  for (const file of files) {
    const mine = codeFindings.filter(f => f.file === file);
    if (!mine.length) continue;
    md.push(`| \`${file}\` | ${CODE_CHECKS.map(([id]) => cell(mine.filter(f => f.check === id))).join(" | ")} |`);
  }
  md.push(`| ほかの ${files.filter(f => !codeFindings.some(x => x.file === f)).length} ファイル | ${CODE_CHECKS.map(() => "✅").join(" | ")} |`, "");
}
if (doCode) md.push(`### アプリ台帳（apps.json。${apps.length} 本）`, "", cell(appFindings), "");
const where = f => f.file ? `\`${f.file}:${f.line}\`` : `\`${f.page}\`${f.view ? ` ${f.view}` : ""}`;
const label = id => (PAGE_CHECKS.find(c => c[0] === id) || CODE_CHECKS.find(c => c[0] === id) || APP_CHECKS.find(c => c[0] === id) || [id, id])[1];
function details(title, list, open) {
  if (!list.length) return;
  md.push(`<details${open ? " open" : ""}><summary>${title}（${list.length} 件）</summary>`, "");
  const groups = new Map();
  for (const f of list) { const k = label(f.check); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(f); }
  for (const [k, g] of groups) {
    md.push(`**${k}**`, "");
    const lines = g.map(f => `- ${where(f)}：${f.msg}${f.reason ? ` — 理由：${f.reason}` : ""}`);
    md.push(...lines.slice(0, 80));
    if (lines.length > 80) md.push(`- ほか ${lines.length - 80} 件`);
    md.push("");
  }
  md.push("</details>", "");
}
details("❌ 失敗", fails, true);
details("⚠️ 警告", warns, false);
details("例外で除いたもの（allow.json）", excused, false);
details("参考（失敗にも警告にもしない）", all.filter(f => f.level === "info"), false);
if (unused.length) {
  md.push("⚠️ allow.json に、使われていない例外があります（直ったなら消してください）：", "");
  for (const a of unused) md.push(`- ${JSON.stringify(a)}`);
  md.push("");
}
const report = md.join("\n");
fs.writeFileSync(path.join(HERE, "report.md"), report);
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, report + "\n");

// ---- 画面 ----
for (const f of fails) console.log(`❌ ${label(f.check)}  ${where(f).replace(/`/g, "")}  ${f.msg}`);
console.log(`\n失敗 ${fails.length} 件／警告 ${warns.length} 件／例外 ${excused.length} 件（くわしくは tools/check/report.md）`);
if (unused.length) console.log(`allow.json の使われていない例外：${unused.length} 件`);
process.exit(fails.length ? 1 : 0);

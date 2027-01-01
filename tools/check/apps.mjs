// アプリ台帳（直下の apps.json。BRAND.md §6）の確認
//
// checkApps：手元のファイルだけで分かること（形・重複・DugoutTools の原本とのずれ・フォルダの抜け）
// checkAppsLive：公開中のページで分かること（リンク切れ・StudyDesk の説明のずれ）。
//   ほかのリポジトリの変更でこのリポジトリの PR が止まらないよう、StudyDesk とのずれは警告にする
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

export const SITE = "https://yatti3g-byte.github.io";
const THIS_REPO = "yatti3g-byte.github.io";
const FILE = "apps.json";
const RULE = ".claude/rules/dugouttools.md";
const STATUS = ["public", "prototype"];
const KEYS = ["id", "name", "tagline", "url", "category", "series", "audience", "status", "repo"];

const read = (root, f) => fs.readFileSync(path.join(root, f), "utf8");
const same = (a, b) => JSON.stringify(Object.entries(a).sort()) === JSON.stringify(Object.entries(b).sort());

// DUGOUTTOOLS.md §2：台帳の表（名前・URL・言語）と、一言説明の表（ja）
export function readLedger(md) {
  const sec = md.split(/^## 2\./m)[1].split(/^## 3\./m)[0];
  const cells = l => l.split("|").slice(1, -1).map(s => s.trim());
  const lines = sec.split("\n").filter(l => l.startsWith("|"));
  const apps = lines.map(cells).filter(c => c.length === 7 && /^[a-z]+$/.test(c[0]) && c[0] !== "id")
    .map(([id, name, , url, lang]) => {
      const urls = url.split(/\s+/), langs = lang.split(/\s+/);
      return { id, name, url: Object.fromEntries(langs.map((l, i) => [l, urls[i]])) };
    });
  const head = lines.findIndex(l => /^\|\s*名前\s*\|\s*ja\s*\|/.test(l));
  // 一言説明の表：名前｜ja｜短い形｜en｜es｜短い形 en｜短い形 es
  const rows = head < 0 ? [] : lines.slice(head + 2).map(cells).filter(c => c.length === 7);
  const taglines = new Map(rows.map(c => [c[0], c[1]]));
  const shorts = new Map(rows.map(c => [c[0], { ja: c[2], en: c[5], es: c[6] }]));
  if (!apps.length || apps.some(a => !taglines.get(a.name))) throw new Error("DUGOUTTOOLS.md §2 の表を読めません（表の形が変わった？）");
  return apps.map(a => ({ ...a, tagline: taglines.get(a.name), short: shorts.get(a.name) }));
}

// shared/series.js の APPS（全ページの一覧とフッターに出るもの）
export function readSeriesJs(js) {
  const m = js.match(/var APPS = (\[[\s\S]*?\n {2}\]);/);
  if (!m) throw new Error("shared/series.js の APPS を読めません（書き方が変わった？）");
  return vm.runInNewContext(m[1]).map(a => ({
    name: a.name, tagline: a.ja, short: a.short && { ...a.short },
    url: typeof a.path === "string" ? Object.fromEntries(Array.from(a.langs, l => [l, a.path])) : { ...a.path },
  }));
}

// ThinkTrace の shared/series-nav.js の APPS。公開中のファイルなので、動かさずに文字として読む
export function readStudyDesk(js) {
  const m = js.match(/const APPS = \[([\s\S]*?)\n {2}\];/);
  const apps = m ? [...m[1].matchAll(/id: "([^"]+)", name: "([^"]+)", desc: "([^"]+)", path: "([^"]*)"/g)]
    .map(([, id, name, tagline, p]) => ({ id, name, tagline, url: { ja: `/ThinkTrace/${p}` } })) : [];
  if (!apps.length) throw new Error("series-nav.js の APPS を読めません（書き方が変わった？）");
  return apps;
}

// 原本（origin）と台帳（mine）を、名前で対応させて比べる。並び順もそろえる
function compare(origin, mine, label, add) {
  for (const o of origin) {
    const a = mine.find(x => x.name === o.name);
    if (!a) { add(null, `${label} にある ${o.name} が台帳にありません`); continue; }
    if (a.tagline !== o.tagline) add(a, `${a.name} の一言説明が ${label} とちがいます：台帳「${a.tagline}」／原本「${o.tagline}」`);
    if (!same(a.url, o.url)) add(a, `${a.name} の URL・言語が ${label} とちがいます：台帳 ${JSON.stringify(a.url)}／原本 ${JSON.stringify(o.url)}`);
  }
  for (const a of mine) if (!origin.some(o => o.name === a.name)) add(a, `${a.name} が ${label} にありません`);
  const both = list => list.map(x => x.name).filter(n => origin.some(o => o.name === n) && mine.some(a => a.name === n));
  if (both(origin).join() !== both(mine).join()) add(null, `並び順が ${label} とちがいます`);
}

function reporter(text) {
  const findings = [];
  const lineOf = a => {
    const i = a && a.id ? text.indexOf(`"id": ${JSON.stringify(a.id)}`) : -1;
    return i < 0 ? 1 : text.slice(0, i).split("\n").length;
  };
  return { findings, add: level => (a, msg) => findings.push({ check: "apps", level, file: FILE, line: lineOf(a), msg }) };
}

export function checkApps(root) {
  let text = "", data;
  try { text = read(root, FILE); data = JSON.parse(text); }
  catch (e) { return { apps: [], findings: [{ check: "apps", level: "fail", file: FILE, line: 1, msg: `台帳を読めません：${e.message}` }] }; }
  const { findings, add } = reporter(text);
  const fail = add("fail");
  if (!["apps", "categories", "series"].every(k => Array.isArray(data[k]))) {
    fail(null, "apps・categories・series の3つの一覧が必要です");
    return { apps: [], findings };
  }
  const apps = data.apps;
  const cats = new Set(data.categories.map(c => c.id));
  const series = new Map(data.series.map(s => [s.id, s]));

  // 形
  const ok = [];
  const seen = { id: new Set(), name: new Set(), url: new Set() };
  const dup = (kind, v, a) => { if (seen[kind].has(v)) fail(a, `${kind} が重なっています：${v}`); seen[kind].add(v); };
  for (const a of apps) {
    const who = a.name || a.id || "名前のない1件";
    const missing = KEYS.filter(k => !(k in a) || (k !== "series" && (a[k] == null || a[k] === "")));
    if (missing.length) { fail(a, `${who} に項目がありません：${missing.join("・")}`); continue; }
    const extra = Object.keys(a).filter(k => !KEYS.includes(k));
    if (extra.length) fail(a, `${who} に決まりにない項目があります：${extra.join("・")}`);
    if (!/^[a-z0-9-]+$/.test(a.id)) fail(a, `${who} の id は英小文字・数字・ハイフンだけにします：${a.id}`);
    if (!cats.has(a.category)) fail(a, `${who} の分類がまちがっています：${a.category}`);
    if (!STATUS.includes(a.status)) fail(a, `${who} の状態がまちがっています：${a.status}`);
    if (a.series !== null && !series.has(a.series)) fail(a, `${who} のシリーズがまちがっています：${a.series}`);
    else if (a.series !== null && series.get(a.series).category !== a.category) fail(a, `${who} の分類が、シリーズの分類とちがいます`);
    dup("id", a.id, a); dup("name", a.name, a);
    const urls = typeof a.url === "object" ? Object.entries(a.url) : [];
    if (!urls.length) { fail(a, `${who} の url は { "ja": "/…/" } の形で書きます`); continue; }
    for (const [lang, u] of urls) {
      if (!/^[a-z]{2}$/.test(lang) || typeof u !== "string" || !/^\/([\w-]+\/)+$/.test(u)) { fail(a, `${who} の URL は /フォルダ/ の形で書きます：${lang} ${u}`); continue; }
      dup("url", u, a);
      if (a.repo === THIS_REPO && !fs.existsSync(path.join(root, u, "index.html"))) fail(a, `${who} の URL に当たるページがありません：${u}`);
    }
    ok.push(a);
  }

  // DugoutTools：原本（§2 と series.js）とのずれ
  const baseball = ok.filter(a => a.series === "dugouttools");
  compare(readLedger(read(root, "DUGOUTTOOLS.md")), baseball, "DUGOUTTOOLS.md §2", fail);
  compare(readSeriesJs(read(root, "shared/series.js")), baseball, "shared/series.js", fail);
  // 一言説明の短い形（シリーズ一覧に出る）：§2 の表と series.js が同じ
  const ledgerShort = new Map(readLedger(read(root, "DUGOUTTOOLS.md")).map(a => [a.name, a.short]));
  for (const a of readSeriesJs(read(root, "shared/series.js"))) {
    if (JSON.stringify(a.short) !== JSON.stringify(ledgerShort.get(a.name)))
      fail(null, `${a.name} の一言説明の短い形が、DUGOUTTOOLS.md §2 と shared/series.js でちがいます：台帳 ${JSON.stringify(ledgerShort.get(a.name))}／series.js ${JSON.stringify(a.short)}`);
  }

  // シリーズの専用ページ（あるときだけ）。アプリではないが、公開しているフォルダとして認める
  const seriesPages = data.series.filter(s => s.page !== undefined);
  for (const s of seriesPages) {
    if (typeof s.page !== "string" || !/^\/[\w-]+\/$/.test(s.page)) fail(null, `${s.name} の専用ページは /フォルダ/ の形で書きます：${s.page}`);
    else if (!fs.existsSync(path.join(root, s.page, "index.html"))) fail(null, `${s.name} の専用ページがありません：${s.page}`);
    else if (seen.url.has(s.page)) fail(null, `${s.name} の専用ページの URL が、アプリと重なっています：${s.page}`);
  }

  // このリポジトリの公開フォルダが、台帳から抜けていないか
  const listed = new Set([...ok.filter(a => a.repo === THIS_REPO).flatMap(a => Object.values(a.url)), ...seriesPages.map(s => String(s.page))].map(u => u.split("/")[1]));
  for (const e of fs.readdirSync(root, { withFileTypes: true })) {
    if (e.isDirectory() && !e.name.startsWith(".") && fs.existsSync(path.join(root, e.name, "index.html")) && !listed.has(e.name)) fail(null, `フォルダ ${e.name}/ が台帳にありません`);
  }

  // 野球アプリのフォルダを触るときに、AI が DUGOUTTOOLS.md を読む設定から抜けていないか
  const claude = read(root, "CLAUDE.md"), rule = read(root, RULE);
  for (const f of new Set(baseball.flatMap(a => Object.values(a.url).map(u => u.split("/")[1])))) {
    if (!claude.includes(`\`${f}/\``)) fail(null, `CLAUDE.md の「先に読むもの」に ${f}/ がありません`);
    if (!rule.includes(`"${f}/**"`)) fail(null, `${RULE} の paths に ${f}/** がありません`);
  }
  return { apps: ok, findings };
}

export async function checkAppsLive(root, apps, get = u => fetch(u, { signal: AbortSignal.timeout(15000) })) {
  const { findings, add } = reporter(read(root, FILE));
  const fail = add("fail"), warn = add("warn");
  await Promise.all(apps.filter(a => a.repo !== THIS_REPO).flatMap(a => Object.values(a.url).map(async u => {
    try {
      const res = await get(SITE + u);
      if (res.status === 404) fail(a, `${a.name} のリンク先がありません（404）：${u}`);
      else if (!res.ok) warn(a, `${a.name} のリンク先を確かめられません（${res.status}）：${u}`);
    } catch { warn(a, `${a.name} のリンク先につながりませんでした：${u}`); }
  })));
  try {
    const res = await get(`${SITE}/ThinkTrace/shared/series-nav.js`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    compare(readStudyDesk(await res.text()), apps.filter(a => a.series === "studydesk"), "StudyDesk の series-nav.js", warn);
  } catch (e) { warn(null, `StudyDesk の series-nav.js と比べられませんでした：${e.message}`); }
  return findings;
}

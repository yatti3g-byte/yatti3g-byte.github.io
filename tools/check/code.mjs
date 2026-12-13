// コードの確認：HTML と JS を読んで調べる（ブラウザは使わない）
import fs from "node:fs";
import path from "node:path";

const SKIP_DIRS = new Set([".git", ".github", "node_modules", "tools"]);

// アクセス解析・広告のドメイン（§6・§11：入れない）
export const TRACKING = [
  "googletagmanager.com", "google-analytics.com", "analytics.google.com", "googlesyndication.com", "doubleclick.net",
  "googleadservices.com", "adservice.google", "connect.facebook.net", "static.hotjar.com", "clarity.ms", "plausible.io",
  "cdn.segment.com", "amazon-adsystem.com", "static.ads-twitter.com", "analytics.tiktok.com", "cloudflareinsights.com",
  "statcounter.com", "mixpanel.com", "cdn.amplitude.com",
];

export function listFiles(root) {
  const out = [];
  (function walk(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name) && !e.name.startsWith(".")) walk(path.join(dir, e.name)); }
      else if (/\.(html|m?js)$/.test(e.name)) out.push(path.relative(root, path.join(dir, e.name)).split(path.sep).join("/"));
    }
  })(root);
  return out.sort();
}

// DUGOUTTOOLS.md §2 の表から、アプリのフォルダごとの保存キー接頭辞を読む
export function readPrefixes(root) {
  const md = fs.readFileSync(path.join(root, "DUGOUTTOOLS.md"), "utf8");
  const sec = md.split(/^## 2\./m)[1].split(/^## 3\./m)[0];
  const rows = sec.split("\n").filter(l => /^\|\s*[a-z]+\s*\|/.test(l) && !/^\|\s*id\s*\|/.test(l));
  const byFolder = {};
  const siblings = {}; // 同じアプリのほかの言語の接頭辞
  const langFolders = {}; // 言語版のあるアプリ：フォルダ → { 言語: フォルダ }
  const all = new Set();
  for (const r of rows) {
    // 行は「| id | 名前 | 塁 | URL | 言語 | 保存キー接頭辞 | sw |」。両端の | の外側の空の欄を落として、名前で取り出す
    const [id, name, , url, lang, prefix] = r.split("|").slice(1, -1).map(s => s.trim());
    const folders = (url.match(/\/[^/\s]+\//g) || []).map(s => s.slice(1, -1));
    const langs = lang.split(/\s+/).filter(Boolean);
    const raw = (prefix.match(/`([^`]+)`/) || [])[1];
    // 読み取りをまちがえたまま、保存キーの確認が素通りにならないよう、欠けていたら止める
    if (!folders.length || !langs.length || !raw) throw new Error(`DUGOUTTOOLS.md §2：${id} の行から URL・言語・保存キー接頭辞を読めません：${r}`);
    if (raw.includes("<lang>")) {
      // 言語版：URL の列と言語の列を、同じ順番で1対1に対応させる（/form-note/ → ja、/form-note-en/ → en …）
      // 英語のページがスペイン語のキーを使う、といった取り違えも失敗にするため
      if (folders.length !== langs.length) throw new Error(`DUGOUTTOOLS.md §2：${name} の URL（${folders.length}個）と言語（${langs.length}個）の数が合いません`);
      const family = langs.map(l => raw.replace("<lang>", l));
      const group = Object.fromEntries(langs.map((l, i) => [l, folders[i]])); // { ja: "form-note", en: "form-note-en", … }
      folders.forEach((f, i) => { byFolder[f] = [family[i]]; siblings[f] = family.filter((_, j) => j !== i); langFolders[f] = group; all.add(family[i]); });
    } else {
      all.add(raw);
      for (const f of folders) byFolder[f] = [raw];
    }
  }
  if (!rows.length || !all.size) throw new Error("DUGOUTTOOLS.md §2 のアプリ台帳を読めません（表の形が変わった？）");
  // アプリ間ブリッジ用の共通接頭辞（§6。どのアプリのページでも使ってよい）
  const sec6 = (md.split(/^## 6\./m)[1] || "").split(/^## 7\./m)[0];
  const common = [...sec6.matchAll(/共通接頭辞は\s*`([^`]+)`/g)].map(m => m[1]);
  for (const p of common) all.add(p);
  return { byFolder, siblings, langFolders, common, all: [...all] };
}

// ---- JS の読み取り（文字列・コメント・正規表現を飛ばして、try の範囲を求める） ----
const REGEX_BEFORE = new Set(["", "(", ",", "=", ":", "[", "!", "&", "|", "?", "{", "}", ";", "+", "-", "*", "%", "<", ">", "~", "^",
  "return", "typeof", "case", "in", "of", "delete", "void", "throw", "new", "else", "do", "yield", "await"]);

export function tryRanges(src) {
  const ranges = [];
  const stack = []; // { kind: "block" | "try" | "tpl", start }
  let i = 0, last = "", word = "";
  const n = src.length;
  function skipTemplate() { // i は ` の次。` か ${ まで進める
    while (i < n) {
      const c = src[i];
      if (c === "\\") { i += 2; continue; }
      if (c === "`") { i++; return; }
      if (c === "$" && src[i + 1] === "{") { stack.push({ kind: "tpl", start: i }); i += 2; return; }
      i++;
    }
  }
  while (i < n) {
    const c = src[i], d = src[i + 1];
    if (c === "/" && d === "/") { const j = src.indexOf("\n", i); i = j < 0 ? n : j; continue; }
    if (c === "/" && d === "*") { const j = src.indexOf("*/", i + 2); i = j < 0 ? n : j + 2; continue; }
    if (c === '"' || c === "'") {
      i++;
      while (i < n && src[i] !== c && src[i] !== "\n") i += src[i] === "\\" ? 2 : 1;
      i++; last = "a"; continue;
    }
    if (c === "`") { i++; skipTemplate(); last = "a"; continue; }
    if (c === "/" && REGEX_BEFORE.has(last)) {
      i++; let cls = false;
      while (i < n && src[i] !== "\n") {
        const ch = src[i];
        if (ch === "\\") { i += 2; continue; }
        if (ch === "[") cls = true; else if (ch === "]") cls = false; else if (ch === "/" && !cls) break;
        i++;
      }
      i++; while (i < n && /[a-z]/i.test(src[i])) i++;
      last = "a"; continue;
    }
    if (/[A-Za-z_$0-9]/.test(c)) {
      let j = i; while (j < n && /[A-Za-z_$0-9]/.test(src[j])) j++;
      word = src.slice(i, j); last = REGEX_BEFORE.has(word) ? word : (word === "try" ? "try" : "a");
      i = j; continue;
    }
    if (/\s/.test(c)) { i++; continue; }
    if (c === "{") { stack.push({ kind: last === "try" ? "try" : "block", start: i }); last = "{"; i++; continue; }
    if (c === "}") {
      const top = stack.pop();
      i++;
      if (top && top.kind === "tpl") { skipTemplate(); last = "a"; continue; }
      if (top && top.kind === "try") ranges.push([top.start, i]);
      last = "}"; continue;
    }
    last = c; i++;
  }
  return ranges;
}

// ページの中の <script>（src なしの JS）を取り出す。offset はファイルの中の位置
function scriptsOf(file, text) {
  if (!file.endsWith(".html")) return [{ code: text, offset: 0 }];
  const out = [];
  const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(text))) {
    const attrs = m[1];
    if (/\bsrc\s*=/.test(attrs)) continue;
    const type = (attrs.match(/\btype\s*=\s*["']?([^"'\s>]+)/i) || [])[1];
    if (type && !/^(module|text\/javascript|application\/javascript)$/i.test(type)) continue;
    out.push({ code: m[2], offset: m.index + m[0].indexOf(">") + 1 });
  }
  return out;
}

function lineOf(text, pos) { let l = 1; for (let i = 0; i < pos && i < text.length; i++) if (text.charCodeAt(i) === 10) l++; return l; }

// 呼び出しの最初の引数の文字列（括弧の深さ0の , か ) まで）
function firstArg(code, start) {
  let depth = 0, i = start, q = null;
  for (; i < code.length; i++) {
    const c = code[i];
    if (q) { if (c === "\\") { i++; continue; } if (c === q) q = null; continue; }
    if (c === '"' || c === "'" || c === "`") { q = c; continue; }
    if (c === "(" || c === "[" || c === "{") depth++;
    else if (c === ")" || c === "]" || c === "}") { if (depth === 0) break; depth--; }
    else if (c === "," && depth === 0) break;
  }
  return code.slice(start, i).trim();
}

// 深さ0で区切る
function splitTop(expr, sep) {
  const parts = []; let depth = 0, q = null, cur = "";
  for (let i = 0; i < expr.length; i++) {
    const c = expr[i];
    if (q) { cur += c; if (c === "\\") { cur += expr[++i] || ""; continue; } if (c === q) q = null; continue; }
    if (c === '"' || c === "'" || c === "`") { q = c; cur += c; continue; }
    if ("([{".includes(c)) depth++; else if (")]}".includes(c)) depth--;
    if (c === sep && depth === 0) { parts.push(cur); cur = ""; continue; }
    cur += c;
  }
  parts.push(cur);
  return parts.map(s => s.trim());
}

// キーの式を、わかる部分だけの文字列にする（わからない部分は \u0000）
function resolveKey(expr, code, depth = 0) {
  expr = expr.trim().replace(/^\((.*)\)$/s, "$1").trim();
  if (depth > 5 || !expr) return ["\u0000"];
  const q = splitTop(expr, "?");
  if (q.length > 1) {
    const branches = splitTop(q.slice(1).join("?"), ":");
    return branches.flatMap(b => resolveKey(b, code, depth + 1));
  }
  const parts = splitTop(expr, "+");
  let acc = [""];
  for (const p of parts) {
    let vals;
    const lit = p.match(/^(["'])((?:\\.|(?!\1).)*)\1$/s);
    if (lit) vals = [lit[2]];
    else if (/^`[\s\S]*`$/.test(p)) vals = [p.slice(1, -1).replace(/\$\{[^}]*\}/g, "\u0000")];
    else if (/^[A-Za-z_$][\w$]*$/.test(p)) vals = resolveIdent(p, code, depth + 1);
    else vals = ["\u0000"];
    acc = acc.flatMap(a => vals.map(v => a + v));
  }
  return [...new Set(acc)];
}

function resolveIdent(name, code, depth) {
  const re = new RegExp(`(?:^|[^\\w$.])${name.replace(/\$/g, "\\$")}\\s*=(?![=>])\\s*`, "g");
  const vals = [];
  const found = [...code.matchAll(re)];
  // 小文字の名前（key など）は、関数の引数や別の用途で何度も代入されるので、1回だけ代入されたときに限る
  if (!/^[A-Z_$][A-Z0-9_$]*$/.test(name) && found.length !== 1) return ["\u0000"];
  for (const m of found) {
    const rhs = firstArgUntil(code, m.index + m[0].length);
    if (!rhs) continue;
    vals.push(...resolveKey(rhs, code, depth));
  }
  return vals.length ? [...new Set(vals)] : ["\u0000"];
}
function firstArgUntil(code, start) { // 代入の右辺（; , ) 改行 まで）
  let depth = 0, i = start, q = null;
  for (; i < code.length; i++) {
    const c = code[i];
    if (q) { if (c === "\\") { i++; continue; } if (c === q) q = null; continue; }
    if (c === '"' || c === "'" || c === "`") { q = c; continue; }
    if ("([{".includes(c)) depth++;
    else if (")]}".includes(c)) { if (depth === 0) break; depth--; }
    else if ((c === ";" || c === "," || c === "\n") && depth === 0) break;
  }
  return code.slice(start, i).trim();
}

// head：キーの、わかっている先頭の部分。partial：その後ろに式からわからない部分が続く
// （'formnote-' + LANG + '-' のように、接頭辞の途中までしかわからないときだけ、途中まで合っていればよい。正しいかは実行時の確認で見る）
export function keyOk(head, prefixes, partial = false) {
  return prefixes.some(p => head.startsWith(p) || (partial && p.startsWith(head) && head.length >= 6));
}

export function checkCode(root) {
  const findings = [];
  const add = (check, level, file, line, msg) => findings.push({ check, level, file, line, msg });
  const { byFolder, siblings, common, all } = readPrefixes(root);
  const files = listFiles(root);
  for (const file of files) {
    const text = fs.readFileSync(path.join(root, file), "utf8");
    const folder = file.includes("/") ? file.split("/")[0] : "";
    const prefixes = byFolder[folder] ? [...byFolder[folder], ...common] : all;
    const others = siblings[folder] || [];

    // 外部のスクリプトには integrity（SRI）を付ける（§6）
    if (file.endsWith(".html")) {
      const re = /<script\b[^>]*\bsrc\s*=\s*["']((?:https?:)?\/\/[^"']+)["'][^>]*>/gi;
      let m;
      while ((m = re.exec(text))) {
        if (!/\bintegrity\s*=/.test(m[0])) add("integrity", "fail", file, lineOf(text, m.index), `integrity がない：${m[1]}`);
        else if (!/\bcrossorigin\s*=/.test(m[0])) add("integrity", "fail", file, lineOf(text, m.index), `crossorigin がない：${m[1]}`);
      }
    }
    // アクセス解析・広告
    for (const d of TRACKING) {
      let idx = text.indexOf(d);
      while (idx >= 0) { add("tracking", "fail", file, lineOf(text, idx), `アクセス解析・広告のドメイン：${d}`); idx = text.indexOf(d, idx + d.length); }
    }
    for (const { code, offset } of scriptsOf(file, text)) {
      // 日付を toISOString から作らない（UTC になり、日本の朝9時前は前の日になる）
      const iso = /toISOString\(\)\s*\.\s*(split\(\s*["'`]T["'`]\s*\)\s*\[\s*0\s*\]|slice\(\s*0\s*,\s*10\s*\)|substr(?:ing)?\(\s*0\s*,\s*10\s*\))/g;
      let m;
      while ((m = iso.exec(code))) add("iso-date", "fail", file, lineOf(text, offset + m.index), `日付を toISOString() から作っている：${m[0]}`);

      // 保存キーの接頭辞（§2・§6）
      const st = /\blocalStorage\s*(?:\.\s*(?:getItem|setItem|removeItem)\s*\(|\[)/g;
      while ((m = st.exec(code))) {
        const arg = firstArg(code, m.index + m[0].length);
        const cands = resolveKey(arg, code).map(v => ({ v, head: v.split("\u0000")[0], partial: v.includes("\u0000") })).filter(c => c.head);
        // ページの言語で切りかえる式（'formnote-' + LANG + '-' の LANG など）は、どの言語になるかを式から決められない。
        // 自分の言語の候補があるときだけ、ほかの言語の候補を見のがす（実際に使われたキーは、実行時の確認で1対1に見る）
        const ownFits = cands.some(c => keyOk(c.head, prefixes, c.partial));
        for (const { v, head, partial } of cands) {
          if (ownFits && keyOk(head, others, partial)) continue;
          if (!keyOk(head, prefixes, partial)) add("storage-key", "fail", file, lineOf(text, offset + m.index), `このフォルダの接頭辞で始まらない保存キー：${JSON.stringify(head)}${v.includes("\u0000") ? "…" : ""}（${prefixes.join(" / ")} で始める）`);
        }
      }

      // localStorage と JSON.parse は try の中で（§6。警告）
      const ranges = tryRanges(code);
      const inTry = pos => ranges.some(([s, e]) => s < pos && pos < e);
      const risky = /\blocalStorage\s*\.\s*(getItem|setItem)\s*\(|\bJSON\s*\.\s*parse\s*\(/g;
      while ((m = risky.exec(code))) {
        if (/^JSON/.test(m[0]) && /^\s*JSON\s*\.\s*stringify\s*\(/.test(code.slice(m.index + m[0].length))) continue; // 複製（失敗しない）
        if (!inTry(m.index)) add("try", "warn", file, lineOf(text, offset + m.index), `try の外：${m[0].replace(/\s+/g, "").replace(/\($/, "()")}`);
      }
    }
  }
  // 同じファイル・同じ内容は1件にまとめ、行の番号を並べる
  const merged = new Map();
  for (const f of findings) {
    const k = `${f.check}|${f.file}|${f.msg}`;
    if (!merged.has(k)) merged.set(k, { ...f, lines: [] });
    merged.get(k).lines.push(f.line);
  }
  const out = [...merged.values()].map(f => {
    const lines = [...new Set(f.lines)];
    return { ...f, line: lines[0], msg: lines.length > 1 ? `${f.msg}（${lines.length} か所：${lines.slice(0, 8).join("・")}${lines.length > 8 ? "…" : ""} 行）` : f.msg };
  });
  return { files, findings: out };
}

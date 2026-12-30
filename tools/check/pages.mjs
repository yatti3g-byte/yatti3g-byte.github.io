// ページの確認：ブラウザ（Playwright の Chromium）で開いて調べる
import fs from "node:fs";
import path from "node:path";
import { keyOk } from "./code.mjs";

export const SITE = "https://yatti3g-byte.github.io";
export const VIEWS = [
  { w: 375, h: 812, scheme: "light", label: "375px・明るい" },
  { w: 375, h: 812, scheme: "dark", label: "375px・暗い" },
  { w: 1280, h: 800, scheme: "light", label: "1280px・明るい" },
  { w: 1280, h: 800, scheme: "dark", label: "1280px・暗い" },
];

// 直下の sitemap.xml（サイトマップの一覧）から、すべてのページの URL を集める
export function pagesFromSitemap(root) {
  const locs = xml => [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map(m => m[1]);
  const fileOf = url => path.join(root, new URL(url).pathname);
  const top = fs.readFileSync(path.join(root, "sitemap.xml"), "utf8");
  const urls = [];
  const queue = /<sitemapindex/.test(top) ? locs(top) : [];
  if (!queue.length) urls.push(...locs(top));
  for (const sm of queue) urls.push(...locs(fs.readFileSync(fileOf(sm), "utf8")));
  return [...new Set(urls)].map(u => ({ url: u, path: new URL(u).pathname }));
}

// §5 の <head> の値（ある・なしは別に見る）。失敗の文を返す
const LOCALE = { ja: "ja_JP", en: "en_US", es: "es_419" }; // §5 は ja_JP。en・es は今の言語版のページの値
export function headValues(r, pg, prefixes) {
  const out = [];
  const h = r.head;
  const isHelp = /\/help\.html$/.test(pg.path);
  const wantType = isHelp ? "article" : "website";
  if (h["og:type"] && h["og:type"] !== wantType) out.push(`og:type が ${h["og:type"]}（${isHelp ? "使い方ページ" : "このページ"}は ${wantType}）`);
  if (h.charset && h.charset.toLowerCase() !== "utf-8") out.push(`charset が ${h.charset}（utf-8 にする）`);
  // viewport：width=device-width と initial-scale=1 があればよい（動画アプリの viewport-fit=cover などは足してよい）
  if (h.viewport) {
    const v = h.viewport.replace(/\s+/g, "").split(",");
    if (!v.includes("width=device-width") || !v.includes("initial-scale=1")) out.push(`viewport が「${h.viewport}」（width=device-width, initial-scale=1 を入れる）`);
    if (v.some(x => /^(user-scalable=no|maximum-scale=1(\.0)?)$/.test(x))) out.push(`viewport が拡大を止めている：${h.viewport}`);
  }
  if (h["og:image:width"] && h["og:image:width"] !== "1200") out.push(`og:image:width が ${h["og:image:width"]}（1200）`);
  if (h["og:image:height"] && h["og:image:height"] !== "630") out.push(`og:image:height が ${h["og:image:height"]}（630）`);
  if (h["twitter:card"] && h["twitter:card"] !== "summary_large_image") out.push(`twitter:card が ${h["twitter:card"]}（summary_large_image）`);
  const base = (r.lang || "").split("-")[0];
  if (!r.lang) out.push("<html> に lang がない");
  else if (h["og:locale"] && LOCALE[base] && h["og:locale"] !== LOCALE[base]) out.push(`og:locale が ${h["og:locale"]}（lang="${r.lang}" のページは ${LOCALE[base]}）`);
  // 言語版のあるアプリ：canonical の後の hreflang（ja・en・es・x-default）が、各言語の同じページを指す
  // （/form-note-es/ のようにフォルダが分かれたアプリも、/TapScore/es/ のように中に入ったアプリも見る）
  const hit = prefixes.langGroups.flatMap(g => Object.values(g).map(dir => ({ g, dir })))
    .filter(x => pg.path.startsWith(x.dir)).sort((a, b) => b.dir.length - a.dir.length)[0]; // いちばん長く合う所
  if (hit) {
    const file = pg.path.slice(hit.dir.length);
    const want = Object.fromEntries(Object.entries(hit.g).map(([l, dir]) => [l, `${SITE}${dir}${file}`]));
    want["x-default"] = want.ja;
    for (const [l, href] of Object.entries(want)) {
      const got = r.alternates.filter(a => a.hreflang === l);
      if (!got.length) out.push(`hreflang="${l}" の alternate がない（${href}）`);
      else if (got.some(a => a.href !== href)) out.push(`hreflang="${l}" の alternate が ${got.map(a => a.href).join("・")}（正：${href}）`);
    }
    for (const a of r.alternates) if (!(a.hreflang in want)) out.push(`余分な hreflang="${a.hreflang}"`);
  }
  return out;
}

// ページの中で動かす：head・フッター・はみ出し・コントラスト・押す所・リンク
function inPage({ contrastExclude }) {
  const q = s => document.querySelector(s);
  const attr = (s, a) => (q(s) && q(s).getAttribute(a) || "").trim();
  const head = {
    charset: q("meta[charset]") ? q("meta[charset]").getAttribute("charset").trim() : "",
    viewport: attr('meta[name="viewport"]', "content"),
    title: (document.title || "").trim(),
    "theme-color": attr('meta[name="theme-color"]', "content"),
    description: attr('meta[name="description"]', "content"),
    "og:title": attr('meta[property="og:title"]', "content"),
    "og:description": attr('meta[property="og:description"]', "content"),
    "og:url": attr('meta[property="og:url"]', "content"),
    "og:type": attr('meta[property="og:type"]', "content"),
    "og:image": attr('meta[property="og:image"]', "content"),
    "og:image:width": attr('meta[property="og:image:width"]', "content"),
    "og:image:height": attr('meta[property="og:image:height"]', "content"),
    "og:locale": attr('meta[property="og:locale"]', "content"),
    "twitter:card": attr('meta[name="twitter:card"]', "content"),
    canonical: attr('link[rel="canonical"]', "href"),
    favicon: attr('link[rel~="icon"]', "href"),
    "apple-touch-icon": attr('link[rel="apple-touch-icon"]', "href"),
  };
  const lang = (document.documentElement.getAttribute("lang") || "").trim();
  const alternates = [...document.querySelectorAll('link[rel="alternate"][hreflang]')].map(l => ({ hreflang: l.getAttribute("hreflang"), href: l.getAttribute("href") }));
  const ds = document.getElementById("dt-series");
  const footer = { exists: !!ds, filled: !!ds && ds.children.length > 0 };
  const de = document.documentElement;
  const overflow = { scroll: Math.max(de.scrollWidth, document.body ? document.body.scrollWidth : 0), client: de.clientWidth };

  // ---- コントラスト ----
  function parse(c) {
    if (!c) return null;
    let m = c.match(/^rgba?\(([^)]+)\)$/);
    if (m) { const p = m[1].split(/[\s,/]+/).filter(Boolean).map(parseFloat); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; }
    m = c.match(/^color\(srgb ([^)]+)\)$/);
    if (m) { const p = m[1].split(/[\s/]+/).filter(Boolean).map(parseFloat); return { r: p[0] * 255, g: p[1] * 255, b: p[2] * 255, a: p.length > 3 ? p[3] : 1 }; }
    return null; // oklch など：計算しない
  }
  const blend = (top, bot) => ({ r: top.r * top.a + bot.r * (1 - top.a), g: top.g * top.a + bot.g * (1 - top.a), b: top.b * top.a + bot.b * (1 - top.a), a: 1 });
  const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const hex = c => "#" + [c.r, c.g, c.b].map(v => Math.round(v).toString(16).padStart(2, "0")).join("");
  const dark = matchMedia("(prefers-color-scheme: dark)").matches && /dark/.test(getComputedStyle(de).colorScheme);
  const canvas = dark ? { r: 18, g: 18, b: 18, a: 1 } : { r: 255, g: 255, b: 255, a: 1 };
  function background(el) {
    const layers = [];
    for (let e = el; e; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.backgroundImage && cs.backgroundImage !== "none") return null; // 画像・グラデーションの上は計算しない
      const c = parse(cs.backgroundColor);
      if (c === null) return null;
      if (c.a > 0) { layers.push(c); if (c.a >= 1) break; }
    }
    let base = canvas;
    for (let i = layers.length - 1; i >= 0; i--) base = blend(layers[i], base);
    return base;
  }
  const describe = el => {
    const one = e => e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + (typeof e.className === "string" && e.className.trim() ? "." + e.className.trim().split(/\s+/).slice(0, 2).join(".") : "");
    const parts = [one(el)];
    if (!el.id && el.parentElement && el.parentElement !== document.body) parts.unshift(one(el.parentElement));
    return parts.join(" > ");
  };
  const visible = (el, cs) => {
    if (cs.visibility !== "visible" || cs.display === "none") return false;
    const r = el.getBoundingClientRect();
    return r.width > 1 && r.height > 1;
  };
  const contrast = [];
  const cstat = { checked: 0, skipped: 0 };
  const seen = new Set();
  for (const el of document.body ? document.body.querySelectorAll("*") : []) {
    if (el.closest("script,style,noscript,template,svg,option,datalist")) continue;
    const text = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join("").replace(/\s+/g, " ").trim();
    if (!text) continue;
    const cs = getComputedStyle(el);
    if (!visible(el, cs)) continue;
    if (el.closest(':disabled,[aria-disabled="true"],[inert]')) continue; // 押せない状態のボタンは除く
    if (contrastExclude.some(x => el.closest(x.selector))) continue;     // §4 の例外
    let op = 1;
    for (let e = el; e; e = e.parentElement) op *= parseFloat(getComputedStyle(e).opacity);
    if (op === 0) continue;
    const fill = parse(cs.webkitTextFillColor);
    const fg0 = fill && fill.a === 0 ? null : (fill || parse(cs.color));
    if (!fg0) continue;
    const bg = background(el);
    cstat.checked++;
    if (!bg) { cstat.skipped++; continue; }
    const fg = blend({ ...fg0, a: fg0.a * op }, bg);
    const r = ratio(fg, bg);
    const size = parseFloat(cs.fontSize), weight = parseInt(cs.fontWeight, 10) || 400;
    const need = size >= 24 && weight >= 700 ? 3 : 4.5;
    if (r + 1e-6 < need) {
      const key = describe(el) + "|" + hex(fg) + "|" + hex(bg);
      if (seen.has(key)) continue;
      seen.add(key);
      contrast.push({ where: describe(el), text: text.slice(0, 24), ratio: Math.round(r * 100) / 100, need, fg: hex(fg), bg: hex(bg) });
    }
  }

  // ---- 押す所（44px 未満は警告） ----
  const tap = [];
  const tapSeen = new Set();
  const sel = 'a[href],button,input:not([type="hidden"]),select,textarea,summary,[role="button"],[role="tab"],[role="checkbox"],[role="switch"],[role="radio"]';
  for (let el of document.querySelectorAll(sel)) {
    if (el.closest(':disabled,[aria-disabled="true"],[inert]')) continue;
    let cs = getComputedStyle(el);
    if (el.tagName === "A" && cs.display === "inline") continue; // 文の中のリンクは対象外
    if ((el.type === "checkbox" || el.type === "radio" || el.type === "file") && el.closest("label")) { el = el.closest("label"); cs = getComputedStyle(el); }
    if (!visible(el, cs) || parseFloat(cs.opacity) === 0) continue;
    const r = el.getBoundingClientRect();
    if (Math.min(r.width, r.height) < 43.5) {
      const where = describe(el);
      if (tapSeen.has(where)) continue;
      tapSeen.add(where);
      tap.push({ where, text: (el.innerText || el.getAttribute("aria-label") || el.value || "").replace(/\s+/g, " ").trim().slice(0, 20), w: Math.round(r.width), h: Math.round(r.height) });
    }
  }

  const links = [...document.querySelectorAll("a[href]")].map(a => a.href);
  const keys = [...(window.__dtKeys || [])];
  return { head, lang, alternates, footer, overflow, contrast, cstat, tap, links, keys };
}

export async function checkPages(browser, { origin, root, pages, allow, prefixes }) {
  const findings = [];
  const add = (check, level, page, view, msg) => findings.push({ check, level, page, view, msg });
  const linkTargets = new Map(); // URL → 最初に見つけたページ
  const imageTargets = new Map(); // og:image → ページ
  for (const pg of pages) {
    for (const v of VIEWS) {
      const ctx = await browser.newContext({ viewport: { width: v.w, height: v.h }, colorScheme: v.scheme, serviceWorkers: "block" });
      // 実行時に使われた保存キーを記録する
      await ctx.addInitScript(() => {
        window.__dtKeys = new Set();
        for (const m of ["getItem", "setItem", "removeItem"]) {
          const orig = Storage.prototype[m];
          Storage.prototype[m] = function (k, ...rest) { if (this === window.localStorage) window.__dtKeys.add(String(k)); return orig.call(this, k, ...rest); };
        }
      });
      const page = await ctx.newPage();
      const errors = [];
      const offline = new Set(); // 外部につながらなかった URL
      page.on("requestfailed", rq => {
        const t = (rq.failure() || {}).errorText || "";
        if (!rq.url().startsWith(origin) && /ERR_(TUNNEL|PROXY|NAME_NOT_RESOLVED|INTERNET_DISCONNECTED|CONNECTION_|ADDRESS_UNREACHABLE|NETWORK_)/.test(t)) offline.add(`${rq.url()}（${t}）`);
      });
      page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
      page.on("pageerror", e => errors.push(String(e.message || e)));
      try {
        const res = await page.goto(origin + pg.path, { waitUntil: "load", timeout: 45000 });
        if (!res || res.status() !== 200) add("console", "fail", pg.path, v.label, `ページが開けない（${res ? res.status() : "応答なし"}）`);
        await page.waitForLoadState("networkidle", { timeout: 5000 }).catch(() => {});
        await page.waitForTimeout(400);
        const r = await page.evaluate(inPage, { contrastExclude: allow.contrastExclude || [] });
        // 外部（CDN など）につながらないのは、確認する環境の通信の制限のことが多いので警告にする（GitHub Actions ではつながる）
        const netErr = /^Failed to load resource: net::ERR_(TUNNEL|PROXY|NAME_NOT_RESOLVED|INTERNET_DISCONNECTED|CONNECTION_|ADDRESS_UNREACHABLE|NETWORK_)/;
        for (const e of [...new Set(errors)]) {
          if (offline.size && netErr.test(e)) continue;
          add("console", "fail", pg.path, v.label, e.slice(0, 300));
        }
        for (const u of offline) add("console", "warn", pg.path, v.label, `外部につながらなかった：${u.slice(0, 200)}`);
        if (r.cstat.skipped) add("contrast", "info", pg.path, v.label, `地が画像・グラデーションなどで測れなかった文字：${r.cstat.skipped} か所（${r.cstat.checked} か所を測った）`);
        if (r.overflow.scroll > r.overflow.client) add("overflow", "fail", pg.path, v.label, `横にはみ出している（ページの幅 ${r.overflow.scroll}px ＞ 画面 ${r.overflow.client}px）`);
        for (const c of r.contrast) add("contrast", "fail", pg.path, v.label, `${c.where}「${c.text}」 ${c.ratio}:1（基準 ${c.need}:1、文字 ${c.fg}／地 ${c.bg}）`);
        for (const t of r.tap) add("tap", "warn", pg.path, v.label, `${t.where}「${t.text}」 ${t.w}×${t.h}px`);
        if (v === VIEWS[0]) {
          // head・フッター・リンク・保存キーは、1つの表示で見れば足りる
          for (const [k, val] of Object.entries(r.head)) if (!val) add("head", "fail", pg.path, "", `${k} がない`);
          if (r.head["og:url"] && r.head["og:url"] !== pg.url) add("head", "fail", pg.path, "", `og:url が自分の URL とちがう：${r.head["og:url"]}（正：${pg.url}）`);
          if (r.head.canonical && r.head.canonical !== pg.url) add("head", "fail", pg.path, "", `canonical が自分の URL とちがう：${r.head.canonical}（正：${pg.url}）`);
          for (const f of headValues(r, pg, prefixes)) add("head", "fail", pg.path, "", f);
          if (r.head["og:image"]) imageTargets.set(r.head["og:image"], pg.path);
          if (pg.path !== "/") {
            if (!r.footer.exists) add("footer", "fail", pg.path, "", "共通フッター（#dt-series）がない");
            else if (!r.footer.filled) add("footer", "fail", pg.path, "", "共通フッター（#dt-series）が空（/shared/series.js が描いていない）");
          }
          for (const l of r.links) if (!linkTargets.has(l.split("#")[0])) linkTargets.set(l.split("#")[0], pg.path);
          const folder = pg.path.split("/")[1] || "";
          const pfx = prefixes.byFolder[folder] || prefixes.all;
          for (const k of r.keys) if (!keyOk(k, pfx)) add("storage-run", "fail", pg.path, "", `実行時に使われた、このフォルダの接頭辞で始まらない保存キー：${JSON.stringify(k)}（${pfx.join(" / ")} で始める）`);
        }
      } catch (e) {
        add("console", "fail", pg.path, v.label, `ページを調べられなかった：${String(e.message || e).split("\n")[0]}`);
      }
      await ctx.close();
    }
  }

  // ---- og:image の画像があるか ----
  for (const [img, from] of imageTargets) {
    let u;
    try { u = new URL(img); } catch { add("head", "fail", from, "", `og:image が URL ではない：${img}`); continue; }
    if (u.origin !== SITE) { add("head", "fail", from, "", `og:image がこのサイトの画像ではない：${img}`); continue; }
    const res = await fetch(origin + u.pathname);
    if (res.status !== 200) add("head", "fail", from, "", `og:image の画像がない（${res.status}）：${img}`);
  }

  // ---- サイト内リンク ----
  const repoTop = new Set(fs.readdirSync(root));
  for (const [href, from] of linkTargets) {
    let u;
    try { u = new URL(href); } catch { continue; }
    if (!/^https?:$/.test(u.protocol)) continue;
    let target;
    if (u.origin === origin) target = u.pathname + u.search;
    else if (u.origin === SITE) target = u.pathname + u.search;
    else continue; // サイトの外
    const first = decodeURIComponent(target.split("?")[0].split("/")[1] || "");
    try {
      if (!first || repoTop.has(first)) {
        const res = await fetch(origin + target, { redirect: "follow" });
        if (res.status !== 200) add("links", "fail", from, "", `リンク先が ${res.status}：${SITE}${target}`);
      } else {
        // 同じドメインの別のリポジトリ（ThinkTrace など）：公開中のページを見る
        const res = await fetch(SITE + target, { redirect: "follow", signal: AbortSignal.timeout(15000) });
        if (res.status !== 200) add("links", "fail", from, "", `リンク先が ${res.status}：${SITE}${target}（別のリポジトリ）`);
      }
    } catch (e) {
      add("links", "warn", from, "", `リンク先を確かめられなかった（通信できない）：${SITE}${target}`);
    }
  }
  return findings;
}

// PitchCount の多言語化（PitchCount/I18N.md）の各段階で、日本語版の画面が変わらないことを確かめる。
// main（変更の前）の版の PitchCount と、今の PitchCount を同じ保存データ・同じ時刻で開き、
// 4つのタブの画面・ページ全体の文・登板可否の共有の文・試合終了の共有の文・AI相談の文を並べ比べる。
// main の版のサーバーは、PitchCount/ の中のファイル（入口・app.css・app.js、のちの langs.js や言語別データ）を
// すべて main の版から出す。そうしないと、段階2・3で main の入口が今の版の app.js を読んでしまい、違いを見つけられない。
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import http from "node:http";
import { test } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";
import { dropUpdated } from "./updated-date.mjs";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const NOW = new Date("2026-05-03T03:00:00Z"); // 日本時間 2026-05-03（日）12:00
const TABS = ["board", "count", "history", "settings"];

function fixture(rule, cls) {
  const players = [
    { id: "p1", name: "先発", no: "1", cls },
    { id: "p2", name: "中継ぎ", no: "11", cls },
    { id: "p3", name: "抑え", no: "18", cls }
  ];
  const outings = [
    { id: "o1", pid: "p1", date: "2026-05-02", n: 55, opp: "ホークス", sid: "g0" },
    { id: "o2", pid: "p2", date: "2026-05-01", n: 30, opp: "ベアーズ" },
    { id: "o3", pid: "p2", date: "2026-05-02", n: 40, opp: "ホークス", sid: "g0" },
    { id: "o4", pid: "p3", date: "2026-04-28", n: 70, opp: "イーグルス" },
    { id: "o5", pid: "p1", date: "2026-05-03", n: 12, opp: "ライオンズ", sid: "g1" }
  ];
  return {
    v: 1, rule, custom: { day: "80", two: "", week: "200" }, players, outings,
    live: { id: "g1", date: "2026-05-03", opp: "ライオンズ", cur: "p1", hist: [] }
  };
}

const CASES = [
  ["gakudo", ""], ["gakudo", "low"], ["chu", ""], ["koko", ""], ["boys", ""],
  ["little", "u12"], ["little", "u10"], ["little", "u8"], ["little", "u14"], ["custom", ""], ["", ""]
];
// 日本語版のリトルリーグは、部門（major・minor・inter）からリトル年齢（u12・u10・u8・u14）に直した（事実の誤りの修正）。
// 比べる元（main）がまだ部門の版のときは、リトルリーグの画面は違うのが正しいので比べない。
// 元がリトル年齢の版になったら（このPRのマージのあと）、自動でまた比べる。リトルリーグの数字は pitchcount.rules.browser.test.js で確かめる
// 共有の文の最後の行は、§7 の形（「（{ルール名}のルール · PitchCountで記録 · DugoutTools）」など）に変えた。
// 比べる元（main）がまだ前の形（「（…のルール・PitchCount）」「（PitchCount）」）のときは、最後の行だけを外して比べる。
// 元が新しい形になったら（このPRのマージのあと）、自動で最後の行も比べる。新しい形そのものは pitchcount.lang.browser.test.js で確かめる
const isShareFootBase = baseRef => { const b = baselineFile(baseRef, "/PitchCount/app.js"); return !!b && String(b).includes("share.footNone"); };
const dropLastLine = text => typeof text === "string" ? text.split("\n").slice(0, -1).join("\n") : text;
// 英語版を足したので、日本語版の設定に「言語」の欄（英語版へのリンクと「記録は言語ごとに別に保存します」）が出る。
// 比べる元（main）の langs.js に英語の行がまだないときは、変えた後の画面からこの欄だけを外して比べる。
// 元に英語の行が入ったら（英語版のPRのマージのあと）、自動でこの欄も比べる。欄の中身は pitchcount.lang.browser.test.js・pitchcount.en.browser.test.js で確かめる
const isEnglishBase = baseRef => { const b = baselineFile(baseRef, "/PitchCount/langs.js"); return !!b && /code:\s*'en'/.test(String(b)); };
// 変えた後の画面から「言語」の欄を外す（描き直すたびに外す）
const DROP_LANG = `new MutationObserver(() => document.querySelectorAll("#main section.card").forEach(sec => {
  const h = sec.querySelector("h2"); if (h && h.textContent === "言語") sec.remove();
})).observe(document, { childList: true, subtree: true });`;
// スペイン語版を足したので、日本語版の設定の「言語」の欄に、スペイン語版へのリンク（Español）が増える。
// 比べる元（main）の langs.js にスペイン語の行がまだないときは、変えた後の画面からこのリンクだけを外して比べる。
// 元にスペイン語の行が入ったら（スペイン語版のPRのマージのあと）、自動でこのリンクも比べる。リンクの中身は pitchcount.es.browser.test.js で確かめる
const isSpanishBase = baseRef => { const b = baselineFile(baseRef, "/PitchCount/langs.js"); return !!b && /code:\s*'es'/.test(String(b)); };
const DROP_ES = `new MutationObserver(() => document.querySelectorAll('#main a[hreflang="es"]').forEach(a => a.remove()))
  .observe(document, { childList: true, subtree: true });`;
const isLittleAgeBase = baseRef => { const b = baselineFile(baseRef, "/PitchCount/app.js"); return !!b && String(b).includes("LLJP_CLS"); };
// 比べる元がまだ部門の版のときは、ほかのルールの画面でも、ルールの一覧のリトルリーグの説明と出典の一行だけが違う。
// その2つを、それぞれのページの表から取って同じ印に置きかえてから比べる（ほかの違いは今までどおり捕まえる）
async function maskLittle(page, captured) {
  const parts = await page.evaluate(() => {
    const ja = window.PC_RULE_TEXT && window.PC_RULE_TEXT.ja;
    if (ja) return [ja.rules.little.desc, ja.sources.find(x => x.startsWith("リトルリーグ："))];
    // 比べる元（段階3の前の版など）に表がないときは、画面の文から探す
    return [];
  });
  let text = JSON.stringify(captured);
  for (const part of parts.filter(Boolean)) {
    // 画面の HTML の形、文字だけ（innerText。リンクのタグを外した形）の両方を置きかえる
    const plain = part.replace(/<[^>]+>/g, "");
    for (const form of [part, plain]) text = text.split(JSON.stringify(form).slice(1, -1)).join("[リトルリーグの文]");
    // HTML の中では & や " が実体参照になっていることがある
    const html = part.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
    text = text.split(JSON.stringify(html).slice(1, -1)).join("[リトルリーグの文]");
  }
  return JSON.parse(text);
}

// 意図した変更：shared/popup.v1.js が、開いたシートへフォーカスを移すために付ける属性だけを外して比べる
const POPUP_FOCUS = ' tabindex="-1" style="outline: none;"';
const dropPopupFocus = html => html.replace('<div class="panel" role="dialog" aria-modal="true"' + POPUP_FOCUS + ">", '<div class="panel" role="dialog" aria-modal="true">');
// ポップアップを閉じると、shared/popup.v1.js が足した履歴を1つ戻す。戻り終わる前に次のページを開くと、その移動が取り消されるので待つ
const historySettled = page => page.waitForFunction(() => !(history.state && history.state.dtPopup));

async function capture(page, url, data) {
  await page.goto(url + "?fixture=" + encodeURIComponent(JSON.stringify(data)));
  await page.waitForSelector("#main nav.tabs, #main section");
  const out = { tabs: {}, share: null };
  for (const tab of TABS) {
    const button = page.locator(`[role="tab"][data-act="tab"][data-v="${tab}"]`);
    if (await button.count()) {
      await button.click();
      out.tabs[tab] = await page.locator("#main").innerHTML();
    }
  }
  out.body = await page.locator("body").innerText();
  // シート（確認・編集）の中身：段階2で文言を表に移したため、開いたときの画面も比べる
  out.sheets = {};
  const SHEETS = [
    ["history", '[data-act="addo"]'], ["history", '[data-act="edito"]'], ["count", '[data-act="adj"]'],
    ["settings", '[data-act="wipe"]'], ["board", 'details summary', '[data-act="editp"]']
  ];
  for (const [tab, ...clicks] of SHEETS) {
    const tabButton = page.locator(`[role="tab"][data-act="tab"][data-v="${tab}"]`);
    if (!(await tabButton.count())) continue;
    await tabButton.click();
    let ok = true;
    for (const sel of clicks) {
      const target = page.locator("#main " + sel).first();
      if (!(await target.count())) { ok = false; break; }
      await target.click();
    }
    if (!ok) continue;
    out.sheets[clicks.join(" ")] = dropPopupFocus(await page.locator("#sheet").innerHTML());
    const close = page.locator('#sheet [data-act="close"]').first();
    if (await close.count()) await close.click();
  }
  // AI相談の文：相談の種類ごとと、名前を伏せないとき
  out.consult = {};
  const boardTab = page.locator('[role="tab"][data-act="tab"][data-v="board"]');
  if (await boardTab.count()) await boardTab.click();
  if (await page.locator(".consult").count()) {
    for (const kind of ["ace", "share", "free", "plan"]) {
      await page.locator(`.consult [data-act="cq"][data-v="${kind}"]`).click();
      if (kind === "free") await page.locator("#cq-free").fill("田中は日曜に投げられる？");
      out.consult[kind] = await page.locator("#cq-text").inputValue();
    }
    await page.locator("#cq-hide").uncheck();
    out.consult.shown = await page.locator("#cq-text").inputValue();
    await page.locator("#cq-hide").check();
  }
  const shareBoard = page.locator('[data-act="tab"][data-v="board"]');
  if (await shareBoard.count()) {
    await shareBoard.first().click();
    const share = page.locator('[data-act="shareBoard"]');
    if (await share.count()) {
      await share.click();
      out.share = await page.locator("#sheet textarea").inputValue();
      await page.locator('#sheet [data-act="close"]').click();
    }
  }
  // 最後に試合を終えて、試合終了の共有の文（gameText()）を比べる（状態が変わるので最後に行う）
  const countTab = page.locator('[role="tab"][data-act="tab"][data-v="count"]');
  if (await countTab.count()) {
    await countTab.click();
    const finish = page.locator('[data-act="finish"]');
    if (await finish.count()) {
      await finish.click();
      await page.locator('#sheet [data-act="yes"]').click();
      out.game = await page.locator("#sheet textarea").inputValue();
      await page.locator('#sheet [data-act="close"]').click();
    }
  }
  await historySettled(page);
  return out;
}

// ページの中で、ルールの表示の文（RULE_TEXT）が、その言語で出すルールについてそろっているかを調べる。
// 開いた画面で使わなかった文（ほかのルールの区分名など）の欠けもここで捕まえる
function ruleTextProblems() {
  const out = [...(window.PC_RULE_MISSING_TEXT || [])];
  // 空白だけの文も欠けとして扱う
  const okText = x => typeof x === "string" && x.trim() !== "";
  const own = (o, k) => !!o && Object.prototype.hasOwnProperty.call(o, k);
  const all = window.PC_RULE_TEXT || {}, rules = window.PC_RULES || {};
  for (const [lang, table] of Object.entries(all)) {
    if (!table) { out.push(lang + ": 表がない"); continue; }
    if (!okText(table.checked)) out.push(lang + ": 確認日がない");
    if (!Array.isArray(table.sources) || !table.sources.length) out.push(lang + ": 出典がない");
    else table.sources.forEach((x, i) => { if (!okText(x)) out.push(lang + ": 出典 " + i + " が空"); });
    const order = Array.isArray(table.order) ? table.order : [];
    if (!order.length) out.push(lang + ": 出すルールがない");
    order.forEach((id, i) => { if (order.indexOf(id) !== i) out.push(lang + ":" + id + ": order に重複"); });
    if (order.indexOf("custom") < 0) out.push(lang + ": 「自分で決める」がない");
    for (const id of order) {
      const r = own(table.rules, id) ? table.rules[id] : null;
      if (!own(rules, id)) { out.push(lang + ":" + id + ": 計算がない"); continue; }
      if (!r) { out.push(lang + ":" + id + ": 文がない"); continue; }
      for (const f of ["name", "short", "desc"]) if (!okText(r[f])) out.push(lang + ":" + id + ": " + f + " がない");
      if (id !== "custom" && !(Array.isArray(r.lines) && r.lines.length)) out.push(lang + ":" + id + ": lines がない");
      if (Array.isArray(r.lines)) r.lines.forEach((x, i) => { if (!okText(x)) out.push(lang + ":" + id + ": lines " + i + " が空"); });
      for (const code of rules[id].classes || []) if (!r.classes || !okText(r.classes[code])) out.push(lang + ":" + id + ": 区分 " + (code || "（空）") + " の名前がない");
    }
  }
  return out;
}

// 投手のいない画面を見てから、チュートリアルを最後まで進めて、各カードの文を集める
async function captureTour(page, url, data) {
  await page.goto(url + "?fixture=" + encodeURIComponent(JSON.stringify(data)));
  await page.waitForSelector("#main section");
  const out = { empty: {}, tour: [] };
  for (const tab of TABS) {
    await page.locator(`[role="tab"][data-act="tab"][data-v="${tab}"]`).click();
    out.empty[tab] = await page.locator("#main").innerHTML();
  }
  await page.locator('[role="tab"][data-act="tab"][data-v="board"]').click();
  await page.locator('#main [data-act="tour"]').first().click();
  for (let i = 0; i < 20; i++) {
    await page.waitForSelector("#tour .tcard");
    out.tour.push(await page.locator("#tour .tcard").innerHTML());
    const nextButton = page.locator('#tour [data-act="tnext"]');
    if (!(await nextButton.count())) break;
    await nextButton.click();
  }
  out.main = await page.locator("#main").innerHTML();
  // 見本の投手の id は開くたびに変わるので、比べる前にそろえる
  return JSON.parse(JSON.stringify(out).replace(/data-id=\\"[A-Za-z0-9_-]+\\"/g, 'data-id=\\"x\\"'));
}

const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "application/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg"
};

// 横断点検（Issue #235 PR3）で、わざと変えた文（ボーイズ中学生の部・リトルの細かい決まり・出典と確認日・残りの球数の注意・AI相談の前置き）。
// main の版にこの直しがないときは、main の版のファイルにも同じ直しを当ててから比べる（main との差分から作った）
const AUDIT_FIXES = {
"/PitchCount/app.js": [
[
"    'board.editPlayers':'投手を追加・編集する',\n    'player.class':'区分',",
"    'board.editPlayers':'投手を追加・編集する',\n    'board.limitNote':'残りの球数は、大会ルールの上限までの数で、安全に投げられる量ではありません。練習で投げた球や、痛み・疲れは入っていません。痛みのある選手は投げさせないでください。',\n    'player.class':'区分',"
],
[
"    'cq.rule.window':'- 1日はその日の合計（1日2試合なら2試合の合計）。連続2日は前日とその日の合計。1週間はその日を含む直近7日間の合計。',",
"    'cq.rule.window':'- 1日はその日の合計（1日2試合なら2試合の合計）。連続2日は前日とその日の合計。1週間は、アプリの計算ではその日を含む直近7日間の合計。大会の数え方が違う場合は、大会要項を優先する。',"
],
[
"    'cq.intro':'あなたは少年野球チームの監督・コーチの、投手起用の参謀です。下の「記録」は、球数カウントアプリ PitchCount が記録した登板と、団体の球数ルールから計算したものです。',",
"    'cq.intro':'あなたは少年野球・高校野球のチームの監督・コーチの、投手起用の参謀です。下の「記録」は、球数カウントアプリ PitchCount が記録した登板と、団体の球数ルールから計算したものです。',"
],
[
"    'cq.r6':'- 選手は子どもです。日本語で、全体で500〜700字に。',",
"    'cq.r6':'- 選手は成長期の子ども・生徒です。日本語で、全体で500〜700字に。',"
],
[
"    checked:'2026年11月26日',",
"    checked:'2027年1月2日',"
],
[
"      boys:{name:'ボーイズリーグ（日本少年野球連盟）',short:'ボーイズリーグ',desc:'1日80球・連続2日で120球。連続2日で80球を超えたら3日目は投げられない。3連投は1日40球まで、4連投は禁止',\n        lines:['- 上限：1日80球、連続する2日間で120球','- 連続する2日間で80球を超えたら、3日目は投げられない。3日続けて投げる日は、その日40球まで。4日続けて投げることはできない']},\n      little:{name:'リトルリーグ',short:'リトルリーグ',desc:'リトル年齢で1日50〜95球（11〜12歳は85球）と休養日。3日続けては投げられない',",
"      boys:{name:'ボーイズリーグ 中学生の部（日本少年野球連盟）',short:'ボーイズ中学生',desc:'1日80球・連続2日で120球。連続2日で80球を超えたら3日目は投げられない。3連投は1日40球まで、4連投は禁止。小学生の部は「自分で決める」で',\n        lines:['- 上限：1日80球、連続する2日間で120球','- 連続する2日間で80球を超えたら、3日目は投げられない。3日続けて投げる日は、その日40球まで。4日続けて投げることはできない',\n          '- 打席の途中で上限に達したら、その打者の打席が終わるまで投げられ、超えた分は数えない。アプリは投げた球をすべて数えるので、残りが少なめに出る',\n          '- ボークの球は数えない。同じ日に2試合で投げたら、連続2日投げたとみなす（アプリは1日として計算する）。練習試合も対象',\n          '- 連続する2日間で80球を超えた投手と、3日続けて投げた投手は、登板した最後の日と翌日は、キャッチャーとしても出場できない（アプリではキャッチャーは数えない）',\n          '- 小学生の部は、1日70球・連続2日で105球、3日続けては投げられない。「自分で決める」で1日70球・連続2日105球を入れる（3日続けて投げることは、アプリでは止めない）',\n          '- キッズの部（4年生以下）は、1日50球まで、2日続けて投げることはできない。「自分で決める」で1日50球を入れる（2日続けて投げることは、アプリでは止めない）']},\n      little:{name:'リトルリーグ',short:'リトルリーグ',desc:'リトル年齢で1日50〜95球（11〜12歳は85球）と休養日。3日続けては投げられない。投げるのは1日1試合まで',"
],
[
"        lines:['- 1日の上限（リトル年齢）：8歳以下50球、9〜10歳75球、11〜12歳85球、13〜14歳95球','- 休養日：1日に21〜35球で1日、36〜50球で2日、51〜65球で3日、66球以上で4日（20球以下は休養日なし）。たとえば土曜に40球なら、日・月が休みで火曜から投げられる','- 3日続けて投げることはできない（20球以下の日も数える）']},",
"        lines:['- 1日の上限（リトル年齢）：8歳以下50球、9〜10歳75球、11〜12歳85球、13〜14歳95球','- 休養日：1日に21〜35球で1日、36〜50球で2日、51〜65球で3日、66球以上で4日（20球以下は休養日なし）。たとえば土曜に40球なら、日・月が休みで火曜から投げられる','- 3日続けて投げることはできない（20球以下の日も数える）',\n          '- 打席の途中で上限に達したら、その打者が塁に出るかアウトになるまでは投げられる。休養日は、その打者への1球目の時点の球数で決まる。アプリは投げた球の合計で決めるので、境目をまたいだ日は休養日が1日多く出ることがある',\n          '- 投げられるのは1日1試合まで（メジャー・マイナー・インターメディエート）。41球以上投げると、その日はキャッチャーができない。ただし、打者の途中で40球に達し、その打者を終わらせて次の打者へ投げる前にマウンドを離れた場合は、合計が41球以上でもキャッチャーができる。キャッチャーを4イニング以上した日は投げられない（アプリではキャッチャーは数えない）']},"
],
[
"      '学童・中学軟式：全日本軟式野球連盟「2026年 競技者必携改訂について」。学童部は1週間210球以内（4年生以下180球）が新設、少年部は1週間350球以内を追加。 <a href=\"https://jsbb.or.jp/docs/ef12bb25f222e15e423c170cdf1cc501576ca00d.pdf\">PDF</a>',\n      '高校：日本高野連は「1週間500球」を2025年度から正式な高校野球特別規則にしました。規定では、登板中に500球に達したら、その打者との対戦が終わるまで投げられ、降板した投手は再登板できません。アプリは500球に達した投手を「投げられない」と表示し、選ぶときに確認を出しますが、再登板を止めはしません。対象は公式大会で、1週間は大会の日程で数えます（アプリは直近7日間の参考値）。',\n      'ボーイズ：2022年のガイドライン。1日80球、連続する2日間で120球以内。連続2日間で80球を超えたら3日目は投球禁止、3連投は1日40球以内、4連投は禁止。',\n      'リトルリーグ：日本リトルリーグ野球協会は、世界リトルリーグの公認規定・競技規則を使っています（協会「リトルリーグ内規（2024年）」）。1日の上限はリトル年齢で決まり、8歳以下50球・9〜10歳75球・11〜12歳85球・13〜14歳95球。休養日は21〜35球で1日、36〜50球で2日、51〜65球で3日、66球以上で4日。どんな場合も3日続けて投げることはできません（世界リトルリーグ Regulation VI、リトルリーグ信越連盟「2024年度 大会規則」。この項目は2026年12月26日に確認）。 <a href=\"https://www.littleleague.org/playing-rules/pitch-count/\">Regulation VI</a>',\n      '「1週間」は、その日を含む直近7日間で計算しています。大会によって数え方や上限が違うことがあるので、大会要項を確かめてください。'",
"      '学童・中学軟式：全日本軟式野球連盟「2026年 競技者必携改訂について（訂正版）」（2026年2月6日）。学童部は1週間210球以内（4年生以下180球）が新設、少年部は1週間350球以内を追加（少年部の1週間は、試合で実際に投げた球の合計）。タイムが宣告されたあとに投げた球も数える。 <a href=\"https://jsbb.or.jp/docs/6db2086a4c72666b829666071660a780284aa5ed.pdf\">PDF</a>（2027年1月2日に確認）',\n      '高校：日本高野連は「1週間500球」を2025年度から正式な高校野球特別規則にしました。規定では、登板中に500球に達したら、その打者との対戦が終わるまで投げられ、降板した投手は再登板できません。アプリは500球に達した投手を「投げられない」と表示し、選ぶときに確認を出しますが、再登板を止めはしません。対象は公式大会で、1週間は大会の日程で数えます（アプリは直近7日間の参考値）。 日本高等学校野球連盟「高校野球特別規則」28（2025年）。 <a href=\"https://www.jhbf.or.jp/memberschool/umpire/specialrule_2025_1.pdf\">PDF</a>（2026年11月26日に確認）',\n      'ボーイズ：日本少年野球連盟のガイドライン（2022年、中学生の部）。1日80球、連続する2日間で120球以内。連続2日間で80球を超えたら3日目は投球禁止、3連投は1日40球以内、4連投は禁止。連続2日間で80球を超えた投手と3連投した投手は、登板最終日と翌日は捕手としても出場できない（大会規定で「翌日」だけのこともあるので、大会要項を優先する）。小学生の部は「小学生投手の投球制限統一ガイドライン」で1日70球・連続2日105球・3連投禁止。キッズの部（4年生以下）は1日50球・連投禁止（日本少年野球連盟「小学生投手の投球制限ガイドライン 2022年版」の補足・キッズの部）。打席の途中で上限に達したらその打席の終わりまで投げられ超過分は数えない、ボークは数えない、ダブルヘッダーで2試合投げたら連続2日とみなす（日本少年野球連盟「中学生投手の投球制限ガイドライン 2022年版」「小学生投手の投球制限ガイドライン 2022年版」、中日本ブロックの大会資料、愛知県東支部予選の大会規定。2027年1月2日に確認）。 <a href=\"https://boysleague-jp.org/wp-content/uploads/2023/03/tamakazugaido_4.pdf\">ガイドライン</a>・<a href=\"https://boys-nakanihon.com/data/upload/ubMGPnxs.pdf\">大会資料</a>',\n      'リトルリーグ：日本リトルリーグ野球協会は、世界リトルリーグの公認規定・競技規則を使っています（協会「リトルリーグ内規（2024年）」）。1日の上限はリトル年齢で決まり、8歳以下50球・9〜10歳75球・11〜12歳85球・13〜14歳95球。休養日は21〜35球で1日、36〜50球で2日、51〜65球で3日、66球以上で4日。どんな場合も3日続けて投げることはできません。打席の途中で上限に達したらその打者が終わるまで投げられ、休養日はその打者への1球目の時点の球数で決まる。投げるのは1日1試合まで。41球以上投げた日はキャッチャー不可（打者の途中で40球に達し、その打者で降りた場合を除く）、キャッチャーを4イニング以上した日は投手不可（世界リトルリーグ Regulation VI、リトルリーグ信越連盟「2024年度 大会規則」。2027年1月2日に確認）。 <a href=\"https://www.littleleague.org/playing-rules/pitch-count/\">Regulation VI</a>',\n      '「1週間」は、どの団体もアプリでは、その日を含む直近7日間で計算しています。大会によって数え方や上限が違うことがあるので、大会要項を確かめてください。'"
],
[
"      (w?'<p class=\"why\">'+esc(w)+'</p>':'')+'</li>';}).join('')+'</ul>';\n  h+='<div class=\"row\"><button class=\"btn primary\" data-act=\"tab\" data-v=\"count\">'+(D.live?t('board.backToCount'):t('board.startCount'))+'</button><button class=\"btn\" data-act=\"shareBoard\">'+t('board.shareLine')+'</button></div>';",
"      (w?'<p class=\"why\">'+esc(w)+'</p>':'')+'</li>';}).join('')+'</ul>';\n  h+='<p class=\"muted\">'+t('board.limitNote')+'</p>';\n  h+='<div class=\"row\"><button class=\"btn primary\" data-act=\"tab\" data-v=\"count\">'+(D.live?t('board.backToCount'):t('board.startCount'))+'</button><button class=\"btn\" data-act=\"shareBoard\">'+t('board.shareLine')+'</button></div>';"
]
],
"/PitchCount/index.html": [
[
"<meta name=\"description\" content=\"少年野球の投手の球数を1球ずつタップで数える無料の球数カウンター。学童70球・中学100球・高校500球・ボーイズ・リトルリーグの球数制限に合わせて、今日あと何球、次はいつ投げられるかを自動で計算。登板管理と投手起用の相談にも。登録なし。\">",
"<meta name=\"description\" content=\"少年野球の投手の球数を1球ずつタップで数える無料の球数カウンター。学童軟式70球・中学軟式100球・高校1週間500球・ボーイズ中学生80球・リトルリーグの球数制限に合わせて、今日あと何球、次はいつ投げられるかを自動で計算。登板管理と投手起用の相談にも。登録なし。\">"
],
[
"<p>PitchCount（ピッチカウント）は、少年野球の投手の球数を1球ずつタップして数え、団体の球数制限に合わせて「今日あと何球投げられるか」「次はいつ投げられるか」を計算する無料のWebアプリです。学童（全日本軟式野球連盟：1日70球・1週間210球）、中学軟式（1日100球・1週間350球）、高校（1週間500球）、ボーイズリーグ（1日80球・連続2日120球と連投の制限）、リトルリーグ（1日の上限と休養日）に対応し、チームの約束に合わせた上限も設定できます。</p>",
"<p>PitchCount（ピッチカウント）は、少年野球の投手の球数を1球ずつタップして数え、団体の球数制限に合わせて「今日あと何球投げられるか」「次はいつ投げられるか」を計算する無料のWebアプリです。学童（全日本軟式野球連盟：1日70球・1週間210球）、中学軟式（1日100球・1週間350球）、高校（1週間500球）、ボーイズリーグ 中学生の部（硬式。1日80球・連続2日120球と連投の制限）、リトルリーグ（硬式。1日の上限と休養日）に対応しています。ここにない団体（小学生の部や、ほかの硬式の団体など）や、チームの約束に合わせた上限は「自分で決める」で設定できます。残りの球数は大会ルールの上限までの数で、安全に投げられる量ではありません。</p>"
]
],
"/PitchCount/data/en/ui.js": [
[
"  'board.editPlayers': 'Add or edit pitchers',\n  'player.class': 'Age group',",
"  'board.editPlayers': 'Add or edit pitchers',\n  'board.limitNote': 'The pitches left are the count up to the league or tournament limit, not a safe amount. They don’t include practice throws, pain, or fatigue. Don’t let a player with pain pitch.',\n  'player.class': 'Age group',"
],
[
"  'cq.rule.window': '- \"Per day\" is the total for that day (both games on a doubleheader day). \"2 days in a row\" is the day before plus that day. \"Per week\" is the last 7 days including that day.',",
"  'cq.rule.window': '- \"Per day\" is the total for that day (both games on a doubleheader day). \"2 days in a row\" is the day before plus that day. \"Per week\" is, in this app, the last 7 days including that day. If the tournament counts it differently, follow the tournament rules.',"
],
[
"  'cq.intro': 'You are an assistant to the manager and coaches of a youth baseball team, helping them decide how to use their pitchers. The \"Records\" below are outings logged in the pitch count app PitchCount, and numbers the app calculated from the league\\'s pitch count rules.',",
"  'cq.intro': 'You are an assistant to the manager and coaches of a youth or high school baseball team, helping them decide how to use their pitchers. The \"Records\" below are outings logged in the pitch count app PitchCount, and numbers the app calculated from the league\\'s pitch count rules.',"
],
[
"  'cq.r6': '- The players are kids. Answer in English, in about 300-450 words in total.',",
"  'cq.r6': '- The players are still growing (youth to high school). Answer in English, in about 300-450 words in total.',"
]
],
"/PitchCount/data/es/ui.js": [
[
"  'board.editPlayers': 'Agregar o editar lanzadores',\n  'player.class': 'Grupo de edad',",
"  'board.editPlayers': 'Agregar o editar lanzadores',\n  'board.limitNote': 'Los lanzamientos que quedan son los que faltan para el límite de la liga o del torneo, no una cantidad segura. No incluyen lo lanzado en práctica, el dolor ni el cansancio. No dejes lanzar a un jugador con dolor.',\n  'player.class': 'Grupo de edad',"
],
[
"  'cq.rule.window': '- “Por día” es el total de ese día (los dos juegos en un día de doble juego). “2 días seguidos” es el día anterior más ese día. “Por semana” son los últimos 7 días contando ese día.',",
"  'cq.rule.window': '- “Por día” es el total de ese día (los dos juegos en un día de doble juego). “2 días seguidos” es el día anterior más ese día. “Por semana” son, en esta app, los últimos 7 días contando ese día. Si el torneo lo cuenta de otra forma, sigue las reglas del torneo.',"
],
[
"  'cq.intro': 'Tu papel es ayudar al mánager y a los coaches de un equipo de béisbol juvenil a decidir cómo usar a sus lanzadores. Los “Registros” de abajo son salidas anotadas en PitchCount, una app para contar lanzamientos, y números que la app calculó con las reglas de conteo de lanzamientos de la liga.',",
"  'cq.intro': 'Tu papel es ayudar al mánager y a los coaches de un equipo de béisbol juvenil o de preparatoria a decidir cómo usar a sus lanzadores. Los “Registros” de abajo son salidas anotadas en PitchCount, una app para contar lanzamientos, y números que la app calculó con las reglas de conteo de lanzamientos de la liga.',"
],
[
"  'cq.r6': '- Los jugadores son menores de edad. Responde en español, con unas 300–450 palabras en total.',",
"  'cq.r6': '- Los jugadores están en crecimiento (de infantiles a preparatoria). Responde en español, con unas 300–450 palabras en total.',"
]
],
"/PitchCount/data/en/rules.js": [
[
"// 出典（2026-12-25 確認）：",
"// 出典（2027-01-02 確認）："
],
[
"  checked: 'December 25, 2026',",
"  checked: 'January 2, 2027',"
],
[
"        '- A player may not pitch on 3 days in a row'",
"        '- A player may not pitch on 3 days in a row',\n        '- If the limit is reached during an at-bat, the pitcher may finish that batter. Rest days are based on the count at the first pitch to that batter. This app uses the total pitches thrown, so it may show one extra rest day when a threshold is crossed during an at-bat',\n        '- Minor, Major and Intermediate (50-70) players may pitch in only one game a day. A player who throws 41 or more pitches may not catch for the rest of that day, unless they reached 40 during an at-bat and left the mound after finishing that batter, before pitching to another one. And a player who catches 4 or more innings may not pitch that day (this app doesn’t track catching)'"
],
[
"    'Little League: Little League Baseball Regulation VI. Daily limit by league age: 6-8: 50, 9-10: 75, 11-12: 85, 13-16: 95. Rest days for league age 14 and under: 21-35 pitches 1 day, 36-50 2 days, 51-65 3 days, 66 or more 4 days. For 15-16: 31-45 pitches 1 day, 46-60 2 days, 61-75 3 days, 76 or more 4 days. A player may never pitch on 3 consecutive days. A pitcher who reaches the limit during an at-bat may finish that batter. <a href=\"https://www.littleleague.org/playing-rules/pitch-count/\" target=\"_blank\" rel=\"noopener\">littleleague.org</a>',",
"    'Little League: Little League Baseball Regulation VI. Daily limit by league age: 6-8: 50, 9-10: 75, 11-12: 85, 13-16: 95. Rest days for league age 14 and under: 21-35 pitches 1 day, 36-50 2 days, 51-65 3 days, 66 or more 4 days. For 15-16: 31-45 pitches 1 day, 46-60 2 days, 61-75 3 days, 76 or more 4 days. A player may never pitch on 3 consecutive days. A pitcher who reaches the limit during an at-bat may finish that batter. A pitcher may finish the batter when reaching the limit, and rest days are based on the count at the first pitch to that batter. One game a day for Minors, Majors and Intermediate. 41 or more pitches: no catching that day (except when 40 was reached during an at-bat and the pitcher left after that batter). Catching 4 or more innings: no pitching that day. <a href=\"https://www.littleleague.org/playing-rules/pitch-count/\" target=\"_blank\" rel=\"noopener\">littleleague.org</a>',"
]
],
"/PitchCount/data/es/rules.js": [
[
"// 出典（2026-12-29 確認）：",
"// 出典（2027-01-02 確認。打席の途中・1日1試合・キャッチャーの行を足した日）："
],
[
"  checked: '29 de diciembre de 2026',",
"  checked: '2 de enero de 2027',"
],
[
"        '- Un jugador no puede lanzar 3 días seguidos'",
"        '- Un jugador no puede lanzar 3 días seguidos',\n        '- Si llega al límite durante un turno al bate, el lanzador puede terminar con ese bateador. Los días de descanso se cuentan con los lanzamientos que llevaba en el primer lanzamiento a ese bateador. Esta app usa el total lanzado, así que puede mostrar un día de descanso de más cuando se cruza un límite durante un turno',\n        '- En Minors, Majors e Intermedia (50-70) solo se puede lanzar en un juego por día. Quien lanza 41 o más no puede ser receptor el resto del día, salvo si llegó a 40 durante un turno al bate y dejó el montículo al terminar con ese bateador, antes de lanzarle a otro. Y quien es receptor 4 entradas o más no puede lanzar ese día (esta app no cuenta el trabajo de receptor)'"
],
[
"    'Pequeñas Ligas: Regulación VI de Little League Baseball. Límite diario según la edad de liga: 6-8: 50, 9-10: 75, 11-12: 85, 13-16: 95. Días de descanso para edad de liga de 14 o menos: 21-35 lanzamientos 1 día, 36-50 2 días, 51-65 3 días, 66 o más 4 días. Para 15-16: 31-45 lanzamientos 1 día, 46-60 2 días, 61-75 3 días, 76 o más 4 días. Un jugador nunca puede lanzar 3 días seguidos. Un lanzador que llega al límite durante un turno al bate puede terminar con ese bateador. <a href=\"https://www.littleleague.org/playing-rules/pitch-count/\" target=\"_blank\" rel=\"noopener\">littleleague.org</a> (en inglés)',",
"    'Pequeñas Ligas: Regulación VI de Little League Baseball. Límite diario según la edad de liga: 6-8: 50, 9-10: 75, 11-12: 85, 13-16: 95. Días de descanso para edad de liga de 14 o menos: 21-35 lanzamientos 1 día, 36-50 2 días, 51-65 3 días, 66 o más 4 días. Para 15-16: 31-45 lanzamientos 1 día, 46-60 2 días, 61-75 3 días, 76 o más 4 días. Un jugador nunca puede lanzar 3 días seguidos. Un lanzador que llega al límite durante un turno al bate puede terminar con ese bateador. <a href=\"https://www.littleleague.org/playing-rules/pitch-count/\" target=\"_blank\" rel=\"noopener\">littleleague.org</a> (en inglés) El lanzador puede terminar con el bateador al llegar al límite, y el descanso se cuenta con los lanzamientos al primer lanzamiento a ese bateador. Un juego por día en Minors, Majors e Intermedia. 41 lanzamientos o más: no puede ser receptor ese día (salvo si llegó a 40 durante un turno y salió al terminar con ese bateador). Receptor 4 entradas o más: no puede lanzar ese día.',"
]
]
};
function patchBaseline(pathname, body) {
  const fixes = AUDIT_FIXES[pathname.endsWith("/") ? pathname + "index.html" : pathname];
  if (!fixes) return body;
  let t = body.toString("utf8");
  for (const [from, to] of fixes) if (!t.includes(to) && t.includes(from)) t = t.replace(from, to);
  return Buffer.from(t, "utf8");
}

// main の版の PitchCount/ の中のファイルを返す。main の版にないファイルは null（404 にする）
function baselineFile(baseRef, pathname) {
  let rel = decodeURIComponent(pathname.slice(1));
  if (rel.endsWith("/")) rel += "index.html";
  try {
    return execFileSync("git", ["show", `${baseRef}:${rel}`], { cwd: ROOT, maxBuffer: 64 * 1024 * 1024 });
  } catch {
    return null;
  }
}

// 画面を開かずに、app.js の中で使う key と UI_STRINGS.ja の表を突き合わせる。
// 比べるテストで開かないトーストや確認シート（試合終了・投手削除・控えの読み込みなど）の key の打ち間違いも捕まえる
test("PitchCount の t() の key がすべて UI_STRINGS.ja にあり、使わない key がない", () => {
  const src = readFileSync(new URL("../../PitchCount/app.js", import.meta.url), "utf8");
  const start = src.indexOf("const UI_STRINGS={");
  const jaStart = src.indexOf("ja:{", start);
  const jaEnd = src.indexOf("\n  }\n};", jaStart);
  assert.ok(start >= 0 && jaStart > start && jaEnd > jaStart, "app.js に UI_STRINGS.ja の表が見つからない");
  // 表の書き方は「1行に1つ、'key':'文',」（単一引用符）に決める。外れた行（1行に2つ・ダブルクォート・
  // 文字列のつなぎ合わせなど）があったら失敗にする。こうすると、行頭の key だけを数えれば重複を見逃さない
  // 字下げの数・コロンの前後の空白・行末のコメント・コメントだけの行は許す（段階3で表を足しやすくするため）
  const rows = src.slice(jaStart + "ja:{".length, jaEnd).split("\n").filter(line => line.trim() && !/^\s*\/\//.test(line));
  const ROW = /^\s*'([a-zA-Z0-9._-]+)'\s*:\s*'(?:[^'\\]|\\.)*'\s*,?\s*(?:\/\/.*)?$/;
  assert.deepEqual(rows.filter(line => !ROW.test(line)), [], "UI_STRINGS.ja の書き方（1行に1つ、'key':'文',）から外れた行がある");
  const keys = rows.map(line => ROW.exec(line)[1]);
  const table = new Set(keys);
  // 表の中で同じ key を2回書くと、あとの文が前の文を黙って上書きするので、重複も失敗にする
  assert.deepEqual(keys.filter((k, i) => keys.indexOf(k) !== i).sort(), [], "UI_STRINGS.ja の中で同じ key が重複している");
  // t() の定義の行（function t(key,vars)）は呼び出しではないので、確かめる前に外す
  const code = (src.slice(0, start) + src.slice(jaEnd)).replace(/\bfunction t\(key,vars\)/, "function t__def()");
  assert.ok(!/\bfunction t\(/.test(code), "t() の定義が見つからないか、形が変わった（定義の行を外す処理を直す）");
  const used = new Set([...code.matchAll(/\bt\('([^']+)'/g)].map(m => m[1]));
  // banWhy() は t(b.key) で呼ぶので、ban={key:'…'} の key も使うものに入れる
  for (const m of code.matchAll(/\bkey:'([^']+)'/g)) used.add(m[1]);
  // 文字の key 以外で t() を呼んでいる所は、banWhy() の t(b.key) だけ（ほかに増えたら、ここで分かる）
  const dynamic = [...code.matchAll(/\bt\((?!')([^,)]*)/g)].map(m => m[1]);
  assert.deepEqual(dynamic, ["b.key"], "文字でない key で t() を呼んでいる所が増えた");
  assert.deepEqual([...used].filter(k => !table.has(k)).sort(), [], "UI_STRINGS.ja にない key を使っている");
  assert.deepEqual([...table].filter(k => !used.has(k)).sort(), [], "UI_STRINGS.ja にあって、どこでも使っていない key");
});

test("PitchCount の日本語版の画面が、main の版と同じ", { timeout: 5 * 60 * 1000 }, async function () {
  const baseRef = process.env.GITHUB_REF === "refs/heads/main"
    ? "HEAD^"
    : `origin/${process.env.GITHUB_BASE_REF || "main"}`;
  const currentServer = await startServer(ROOT);
  const currentOrigin = `http://127.0.0.1:${currentServer.address().port}`;
  // PitchCount/ の中は main の版から出し、そのほか（shared/ など）は今の版から出す（共通部品の変更は、このテストの対象外）
  const baselineServer = http.createServer(async (req, res) => {
    try {
      const pathname = new URL(req.url, "http://localhost").pathname;
      if (pathname.startsWith("/PitchCount/")) {
        const raw = baselineFile(baseRef, pathname);
        const body = raw && patchBaseline(pathname, raw);
        if (!body) {
          res.writeHead(404, { "cache-control": "no-store" });
          res.end("not in base");
          return;
        }
        const ext = (pathname.endsWith("/") ? ".html" : pathname.slice(pathname.lastIndexOf(".")));
        res.writeHead(200, { "content-type": TYPES[ext] || "application/octet-stream", "cache-control": "no-store" });
        res.end(body);
        return;
      }
      const upstream = await fetch(currentOrigin + req.url);
      res.writeHead(upstream.status, {
        "content-type": upstream.headers.get("content-type") || "application/octet-stream",
        "cache-control": "no-store"
      });
      res.end(Buffer.from(await upstream.arrayBuffer()));
    } catch (error) {
      res.writeHead(500);
      res.end(String(error));
    }
  });
  await new Promise(resolve => baselineServer.listen(0, "127.0.0.1", resolve));
  const baselineUrl = `http://127.0.0.1:${baselineServer.address().port}/PitchCount/`;
  const currentUrl = `${currentOrigin}/PitchCount/`;
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ timezoneId: "Asia/Tokyo", viewport: { width: 375, height: 844 }, serviceWorkers: "block" });
    await context.addInitScript(() => {
      const value = new URLSearchParams(location.search).get("fixture");
      // 日本語版は pitchcount-v1、試験用の英語の行は pitchcount-en-v1 に保存する（保存キーは言語ごと）
      if (value) for (const key of ["pitchcount-v1", "pitchcount-en-v1"]) localStorage.setItem(key, value);
    });
    const errors = [];
    const littleComparable = isLittleAgeBase(baseRef);
    const footComparable = isShareFootBase(baseRef);
    const langComparable = isEnglishBase(baseRef);
    const esComparable = isSpanishBase(baseRef);
    for (const [rule, cls] of CASES) {
      if (rule === "little" && !littleComparable) continue;
      const before = await context.newPage();
      const after = await context.newPage();
      if (!langComparable) await after.addInitScript(DROP_LANG);
      if (!esComparable) await after.addInitScript(DROP_ES);
      before.on("pageerror", error => errors.push(`base: ${error.message}`));
      after.on("pageerror", error => errors.push(`changed: ${error.message}`));
      await before.clock.install({ time: NOW });
      await after.clock.install({ time: NOW });
      const data = fixture(rule, cls);
      let [expected, actual] = await Promise.all([capture(before, baselineUrl, data), capture(after, currentUrl, data)]);
      if (!littleComparable) [expected, actual] = await Promise.all([maskLittle(before, expected), maskLittle(after, actual)]);
      if (!footComparable) for (const x of [expected, actual]) { x.share = dropLastLine(x.share); x.game = dropLastLine(x.game); }
      assert.deepEqual(dropUpdated(actual), dropUpdated(expected), `PitchCount の画面が変わった（rule=${rule || "なし"} cls=${cls || "なし"}）`);
      assert.deepEqual(await after.evaluate(() => window.PC_UI_MISSING_STRINGS || []), [], "画面の文言の表に欠けた key がある");
      assert.deepEqual(await after.evaluate(ruleTextProblems), [], "ルールの表示の文（RULE_TEXT）に欠けがある");
      await before.close();
      await after.close();
    }
    // 投手のいない画面と、見本で体験する（チュートリアル）の案内の文
    for (const rule of ["gakudo", "little"]) {
      if (rule === "little" && !littleComparable) continue;
      const before = await context.newPage();
      const after = await context.newPage();
      if (!langComparable) await after.addInitScript(DROP_LANG);
      if (!esComparable) await after.addInitScript(DROP_ES);
      before.on("pageerror", error => errors.push(`base: ${error.message}`));
      after.on("pageerror", error => errors.push(`changed: ${error.message}`));
      await before.clock.install({ time: NOW });
      await after.clock.install({ time: NOW });
      const data = { v: 1, rule, custom: { day: "", two: "", week: "" }, players: [], outings: [], live: null };
      let [expected, actual] = await Promise.all([captureTour(before, baselineUrl, data), captureTour(after, currentUrl, data)]);
      if (!littleComparable) [expected, actual] = await Promise.all([maskLittle(before, expected), maskLittle(after, actual)]);
      assert.deepEqual(dropUpdated(actual), dropUpdated(expected), `投手のいない画面かチュートリアルが変わった（rule=${rule}）`);
      assert.deepEqual(await after.evaluate(() => window.PC_UI_MISSING_STRINGS || []), [], "画面の文言の表に欠けた key がある");
      await before.close();
      await after.close();
    }
    // ほかの言語の表が一部だけ欠けているとき・表がオブジェクトでないときに、記録して日本語に倒れることを確かめる。
    // 入口の lang を en にし、langs.js に en の行と、壊れた表を足したページで開く（UI の文言は en の表がないので日本語に倒れる）
    const BROKEN = {
      partial: { rules: { little: { name: "Little League", lines: ["", "x"], classes: { u12: "Ages 11-12", u10: "" } }, custom: { name: "Custom" } } },
      text: "not a table",
      empty: {},
      badOrder: { checked: "2026-12-25", sources: ["src"], order: ["nope", "nope"], rules: {} },
      spaces: { checked: " ", sources: [" "], order: ["constructor", "little", "toString", "custom"],
        rules: { little: { name: " ", short: " ", desc: " ", lines: [" "], classes: { u12: " ", u10: " ", u8: " ", u14: " " } }, custom: { name: "Custom", short: " ", desc: " " } } }
    };
    for (const [name, table] of Object.entries(BROKEN)) {
      const page = await context.newPage();
      page.on("pageerror", error => errors.push(`broken ${name}: ${error.message}`));
      await page.route(/\/PitchCount\/(index\.html)?(\?.*)?$/, async route => {
        const response = await route.fetch();
        route.fulfill({ response, body: (await response.text()).replace('<html lang="ja">', '<html lang="en">') });
      });
      await page.route(/\/PitchCount\/langs\.js$/, async route => {
        const response = await route.fetch();
        route.fulfill({ response, body: (await response.text()) +
          `\nwindow.PC_TEST_RULES=${JSON.stringify(table)};window.PC_LANGS=window.PC_LANGS.filter(x=>x.code!=='en');window.PC_LANGS.push({code:'en',storageKey:'pitchcount-en-v1',ui:null,rules:'PC_TEST_RULES'});` });
      });
      await page.clock.install({ time: NOW });
      const data = fixture("little", "u10");
      await capture(page, currentUrl, data);
      const missing = await page.evaluate(() => window.PC_RULE_MISSING_TEXT);
      await page.locator('[role="tab"][data-act="tab"][data-v="settings"]').click();
      const settingsText = await page.locator("#main").innerText();
      await page.locator('[role="tab"][data-act="tab"][data-v="board"]').click();
      const consultText = await page.locator("#cq-text").inputValue();
      assert.ok(missing.length > 0, `壊れた表（${name}）の欠けが記録されていない`);
      assert.ok(!/undefined/.test(settingsText + consultText), `壊れた表（${name}）で undefined が出た`);
      assert.match(settingsText, /2026年11月26日|2026-12-25/, `壊れた表（${name}）で確認日が出ない`);
      await page.locator('[role="tab"][data-act="tab"][data-v="settings"]').click();
      assert.ok(await page.locator("#main .rules .rule").count() > 0, `壊れた表（${name}）で出すルールが0件`);
      assert.ok(await page.locator("#main .src li").count() > 0, `壊れた表（${name}）で出典が0件`);
      if (name === "partial") {
        for (const key of ["en:checked", "en:sources", "en:order", "en:little:short", "en:little:desc", "en:little:lines", "en:little:u10", "en:custom:short"]) {
          assert.ok(missing.includes(key), `壊れた表（partial）で ${key} が記録されていない: ${missing.join(", ")}`);
        }
        assert.match(consultText, /- 1日の上限（リトル年齢）：8歳以下50球/, "lines が欠けたとき、AI相談の上限の行が日本語に倒れていない");
      }
      if (name === "text" || name === "empty") assert.ok(missing.includes(name === "text" ? "en" : "en:checked"), `壊れた表（${name}）の記録: ${missing.join(", ")}`);
      if (name === "spaces") {
        for (const key of ["en:checked", "en:sources", "en:order:constructor", "en:order:toString", "en:little:name", "en:little:short", "en:little:desc", "en:little:lines", "en:little:u10", "en:custom:short", "en:custom:desc"]) {
          assert.ok(missing.includes(key), `空白だけの表（spaces）で ${key} が記録されていない: ${missing.join(", ")}`);
        }
        const ids = await page.evaluate(() => [...document.querySelectorAll("#main .rules .rule")].map(b => b.dataset.v));
        assert.deepEqual(ids, ["little", "custom"], "order の未知の id（constructor・toString）が出すルールに入った");
      }
      if (name === "badOrder") assert.ok(missing.includes("en:order"), `order に計算のあるルールがないときの記録: ${missing.join(", ")}`);
      await page.close();
    }
    assert.deepEqual(errors, [], "ブラウザのエラー");
    await context.close();
  } finally {
    await browser.close();
    await new Promise(resolve => baselineServer.close(resolve));
    await new Promise(resolve => currentServer.close(resolve));
  }
});

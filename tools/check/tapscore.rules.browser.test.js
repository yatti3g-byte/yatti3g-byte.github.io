// TapScore の記録の決まりの境目を確かめる（Issue #235 PR2。PR #237 のレビュー対応）
// - 犠牲フライ：外野手のフライ・ライナーで三塁走者が生還したら自動で犠飛。内野手・野手を選んでいないときは自動では変えず、走者の確認で選べる
// - 犠打：2アウトや走者なしでは、ふつうの入力（2か所）と訂正の画面で選べない。訂正の画面で、先の走者アウト・打者出塁（野選）、打者も走者もアウト（併殺）、走者が進まない形は犠打のまま保存できない。全員セーフの犠打は残る
// - 犠牲フライ（訂正の画面）：2アウトや三塁走者なしでは選べない。打者が出塁した形・三塁走者が生還しない形は保存できない
// - ホールド：NPB の規定（3点差以内は1回以上、同点の走者が塁・打席・次打者、3回以上）
import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");

async function withPage(fn) {
  const server = await startServer(ROOT);
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ viewport: { width: 375, height: 812 }, serviceWorkers: "block" });
    await context.addInitScript(() => { if (sessionStorage.getItem("seeded")) return; sessionStorage.setItem("seeded", "1"); localStorage.clear(); });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.goto(`http://127.0.0.1:${server.address().port}/TapScore/`);
    await page.waitForSelector("#main *");
    // 見本の試合を1つ作り、それを写して空の試合にする（画面を描くのに要る項目をそろえるため）
    await page.evaluate(() => {
      makeSample(false);
      const src = Object.keys(games).find(id => games[id].sample);
      const g = JSON.parse(JSON.stringify(games[src]));
      g.ev = []; delete g.sample; delete g.decFix; g.mode = "pitch";
      games.t1 = g; ui.gid = "t1"; ui.canWrite = true; ui.tab = "score"; ui.S = null; render();
    });
    await fn(page);
    assert.deepEqual(errors, [], "ブラウザのエラー");
  } finally {
    await browser.close();
    await new Promise(r => server.close(r));
  }
}

test("犠牲フライ：外野手なら自動、内野手・野手なしは自動では変えず、走者の確認で選べる", async () => {
  await withPage(async page => {
    const r = await page.evaluate(() => {
      const g = games.t1;
      // 0アウト三塁（打者が三塁打）から、フライ・ライナーで三塁走者が生還
      const run = (res, f, sf) => {
        g.ev = [{ t: "bip", res: "3B", b: 3, q: 1 }]; ui.S = replay(g);
        ui.pend = { res, b: 0, r: { 3: 4 }, q: 1 }; if (f) ui.pend.f = f; if (sf != null) ui.pend.sf = sf;
        commitBip(); return g.ev[g.ev.length - 1].res;
      };
      // 走者の確認の画面に、選ぶボタンが出るか
      const ask = f => {
        g.ev = [{ t: "bip", res: "3B", b: 3, q: 1 }]; ui.S = replay(g);
        ui.pend = { res: "FO", b: 0, r: { 3: 4 }, q: 1 }; if (f) ui.pend.f = f;
        openSheet("adv"); const h = document.getElementById("sheet").innerHTML; closeSheet(); ui.pend = null;
        return { chips: h.includes('data-act="adv-sf"'), tag: h.includes(ut("adv.tagUp")) };
      };
      // ボタンで「犠牲フライにする」を選んで確定する流れ
      const viaButton = f => {
        g.ev = [{ t: "bip", res: "3B", b: 3, q: 1 }]; ui.S = replay(g);
        ui.pend = { res: "FO", b: 0, r: { 3: 4 }, q: 1, f };
        openSheet("adv");
        const on = document.querySelector('[data-act="adv-sf"].on').dataset.v;
        document.querySelector('[data-act="adv-sf"][data-v="1"]').click();
        const pressed = document.querySelector('[data-act="adv-sf"][data-v="1"]').getAttribute("aria-pressed");
        acts["adv-ok"]();
        return { before: on, pressed, res: g.ev[g.ev.length - 1].res };
      };
      return {
        outfieldLiner: run("LO", 8), outfieldFly: run("FO", 9),
        infieldFly: run("FO", 6), infieldFlyYes: run("FO", 6, true),
        noFielder: run("FO", 0), noFielderYes: run("LO", 0, true),
        askOutfield: ask(8), askInfield: ask(4), askNone: ask(0),
        button: viaButton(5)
      };
    });
    assert.equal(r.outfieldLiner, "SF", "外野手のライナー＋生還は犠飛");
    assert.equal(r.outfieldFly, "SF");
    assert.equal(r.infieldFly, "FO", "内野手のフライ＋生還は、既定ではフライのまま");
    assert.equal(r.infieldFlyYes, "SF", "内野手でも、選べば犠飛");
    assert.equal(r.noFielder, "FO", "野手を選んでいないときは、自動では犠飛にならない");
    assert.equal(r.noFielderYes, "SF");
    assert.deepEqual(r.askOutfield, { chips: false, tag: true });
    assert.deepEqual(r.askInfield, { chips: true, tag: false });
    assert.deepEqual(r.askNone, { chips: true, tag: false });
    assert.deepEqual(r.button, { before: "0", pressed: "true", res: "SF" }, "初めは「しない」。押すと犠飛で記録");
  });
});

test("犠打・犠飛：場面に合わないものは選べず、形の合わないものは保存できない。全員セーフの犠打・ふつうの犠飛は残る", async () => {
  await withPage(async page => {
    const r = await page.evaluate(() => {
      const g = games.t1;
      const K = { t: "pa", k: "K" }, single = { t: "bip", res: "1B", b: 1, q: 1 };
      const dis = html => /disabled/.test(html);
      // ふつうの入力：結果のシート（resBtn）と、簡易入力のボタン（rb）
      const normal = ev => {
        g.ev = ev; ui.S = replay(g);
        const sheet = dis(resBtn("SAC", ui.S));
        g.mode = "pa"; render();
        const q = document.querySelector('[data-act="qres"][data-res="SAC"]');
        const quick = q ? q.disabled : null;
        g.mode = "pitch"; render();
        return { sheet, quick };
      };
      // 訂正の画面：最後の記録（犠打）を開く
      const edit = (ev, rec) => {
        g.ev = ev.concat([rec]); ui.S = replay(g); render();
        acts.edit({ dataset: { ei: String(g.ev.length - 1) } });
        const chip = document.querySelector('[data-act="ed-res"][data-v="' + rec.res + '"]');
        const save = document.querySelector('[data-act="ed-save"]');
        const warn = [...document.querySelectorAll("#sheet .warn")].map(x => x.textContent);
        closeSheet();
        return { chipDisabled: chip.disabled, saveDisabled: save.disabled, warn };
      };
      const sacAt = (ev, sac) => { g.ev = ev.concat([sac]); const B = [...replay(g).bst[0].values()]; return { sh: B.reduce((a, x) => a + x.sh, 0), ab: B.reduce((a, x) => a + x.ab, 0) }; };
      const triple = { t: "bip", res: "3B", b: 3, q: 1 };
      const oneOn = [single], twoOut = [single, K, K], third = [triple], thirdTwoOut = [triple, K, K];
      return {
        normal0: normal(oneOn), normal2: normal(twoOut), normalEmpty: normal([]),
        edit2: edit(twoOut, { t: "bip", res: "SAC", b: 0, q: 1, r: { 1: 2 } }),
        editEmpty: edit([], { t: "bip", res: "SAC", b: 0, q: 1 }),
        editLeadOut: edit(oneOn, { t: "bip", res: "SAC", b: 1, q: 1, r: { 1: 0 } }),
        editAllSafe: edit(oneOn, { t: "bip", res: "SAC", b: 1, q: 1, r: { 1: 2 } }),
        editOk: edit(oneOn, { t: "bip", res: "SAC", b: 0, q: 1, r: { 1: 2 } }),
        editSacDP: edit(oneOn, { t: "bip", res: "SAC", b: 0, q: 1, r: { 1: 0 } }),
        editSacNone: edit(oneOn, { t: "bip", res: "SAC", b: 0, q: 1, r: { 1: 1 } }),
        // 訂正の画面の犠牲フライ
        sf2: edit(thirdTwoOut, { t: "bip", res: "SF", b: 0, q: 1, r: { 3: 4 } }),
        sfNo3: edit(oneOn, { t: "bip", res: "SF", b: 0, q: 1, r: { 1: 1 } }),
        sfSafe: edit(third, { t: "bip", res: "SF", b: 1, q: 1, r: { 3: 4 } }),
        sfNoScore: edit(third, { t: "bip", res: "SF", b: 0, q: 1, r: { 3: 3 } }),
        sfOk: edit(third, { t: "bip", res: "SF", b: 0, q: 1, r: { 3: 4 } }),
        // 先の走者アウト・打者出塁を野選で入れると打数に入る。全員セーフの犠打は打数に入らない
        fc: sacAt(oneOn, { t: "bip", res: "FC", b: 1, q: 1, r: { 1: 0 } }),
        allSafe: sacAt(oneOn, { t: "bip", res: "SAC", b: 1, q: 1, r: { 1: 2 } }),
        sacBad: ut("edit.sacBad"), sacLead: ut("edit.sacLead"), sacDP: ut("edit.sacDP"), sacNone: ut("edit.sacNone"),
        sfBad: ut("edit.sfBad"), sfShape: ut("edit.sfShape")
      };
    });
    assert.deepEqual(r.normal0, { sheet: false, quick: false }, "0アウト一塁では犠打を選べる");
    assert.deepEqual(r.normal2, { sheet: true, quick: true }, "2アウトではふつうの入力2か所とも選べない");
    assert.deepEqual(r.normalEmpty, { sheet: true, quick: true }, "走者なしでは選べない");
    assert.deepEqual(r.edit2, { chipDisabled: true, saveDisabled: true, warn: [r.sacBad] }, "訂正の画面：2アウトの犠打は選べず、保存できず、理由が出る");
    assert.deepEqual(r.editEmpty, { chipDisabled: true, saveDisabled: true, warn: [r.sacBad] });
    assert.deepEqual(r.editLeadOut, { chipDisabled: false, saveDisabled: true, warn: [r.sacLead] }, "先の走者アウト・打者出塁は犠打で保存できない");
    assert.deepEqual(r.editAllSafe, { chipDisabled: false, saveDisabled: false, warn: [] }, "全員セーフの犠打（9.08(b)）は残る");
    assert.deepEqual(r.editOk, { chipDisabled: false, saveDisabled: false, warn: [] });
    assert.deepEqual(r.editSacDP, { chipDisabled: false, saveDisabled: true, warn: [r.sacDP] }, "打者も走者もアウト（併殺の形）は犠打で保存できない");
    assert.deepEqual(r.editSacNone, { chipDisabled: false, saveDisabled: true, warn: [r.sacNone] }, "走者が進んでいない形は犠打で保存できない");
    assert.deepEqual(r.sf2, { chipDisabled: true, saveDisabled: true, warn: [r.sfBad] }, "訂正の画面：2アウトの犠飛は選べず、保存できない");
    assert.deepEqual(r.sfNo3, { chipDisabled: true, saveDisabled: true, warn: [r.sfBad] }, "三塁走者なしの犠飛は選べず、保存できない");
    assert.deepEqual(r.sfSafe, { chipDisabled: false, saveDisabled: true, warn: [r.sfShape] }, "打者が出塁した犠飛は保存できない");
    assert.deepEqual(r.sfNoScore, { chipDisabled: false, saveDisabled: true, warn: [r.sfShape] }, "三塁走者が生還していない犠飛は保存できない");
    assert.deepEqual(r.sfOk, { chipDisabled: false, saveDisabled: false, warn: [] }, "ふつうの犠飛は保存できる");
    // 前の単打の打数1をふくむ
    assert.deepEqual([r.fc.sh, r.fc.ab], [0, 2], "野選は打数に入る（単打1＋野選1）");
    assert.deepEqual([r.allSafe.sh, r.allSafe.ab], [1, 1], "全員セーフの犠打は犠打1で、打数に入らない（単打の1だけ）");
  });
});

test("ホールド：NPB の規定の境目", async () => {
  await withPage(async page => {
    const r = await page.evaluate(() => {
      const K = { t: "pa", k: "K" }, BB = { t: "pa", k: "BB" }, HR = { t: "bip", res: "HR", b: 4, q: 1 };
      const pc = n => ({ t: "pc", tm: 0, n });
      // 9回の試合。1回表に先攻（チーム0）が lead 点とり、あとは三振だけ。先発が5回まで投げ、6回裏の前に before（四球など）、
      // 6回裏から救援 R が rOuts 個のアウトをとって降板し、抑え C が最後まで投げる
      const hold = (lead, before, rOuts) => {
        const ev = [];let left = rOuts, cIn = false;
        for (let inn = 1; inn <= 9; inn++) {
          if (inn === 1) for (let i = 0; i < lead; i++) ev.push(HR);
          ev.push(K, K, K);
          if (inn < 6) { ev.push(K, K, K); continue; }
          if (inn === 6) ev.push(...before, pc("R"));
          for (let k = 0; k < 3; k++) { if (left === 0 && !cIn) { ev.push(pc("C")); cIn = true; } ev.push(K); left--; }
        }
        ev.push({ t: "end", why: "reg" });
        const S = replay(Object.assign({}, games.t1, { ev }));
        return { H: S.dec.H.includes("0|R"), W: S.dec.W, S: S.dec.S };
      };
      return {
        two1: hold(2, [], 1),
        three1: hold(3, [], 1), three3: hold(3, [], 3),
        fourLoaded1: hold(4, [BB, BB, BB], 1),
        big9: hold(8, [], 9), big8: hold(8, [], 8)
      };
    });
    assert.equal(r.two1.H, true, "2点差・アウト1つ＝ホールド（同点の走者が次打者）");
    assert.equal(r.three1.H, false, "3点差・走者なし・アウト1つ＝ホールドでない");
    assert.equal(r.three3.H, true, "3点差・1回＝ホールド");
    assert.equal(r.fourLoaded1.H, true, "4点差・満塁・アウト1つ＝ホールド（同点の走者が打席）");
    assert.equal(r.big9.H, true, "大きなリード・3回以上＝ホールド");
    assert.equal(r.big8.H, false, "大きなリード・3回未満＝ホールドでない");
    for (const k of Object.keys(r)) assert.notEqual(r[k].W, "R", k + "：R は勝利投手ではない");
  });
});

import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import http from "node:http";
import { test } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const GAME_KEY = "tapscore-games-v1";
const ROSTER_KEY = "tapscore-clubs-v1";

function listen(server) {
  return new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
}

function close(server) {
  return new Promise(resolve => server.close(resolve));
}

function game(id = "game-one", name = "Test game", updatedAt = 1) {
  return {
    [id]: {
      name,
      date: "2026-12-10",
      inn: 7,
      teams: ["Home", "Away"],
      lu: [[], []],
      ev: [],
      created: 1,
      upd: updatedAt
    }
  };
}

function clubData(name = "Falcons", playerName = "Player") {
  return {
    v: 1,
    clubs: [{
      id: "club-1",
      clubName: name,
      aliases: [],
      opponents: [],
      squads: [],
      numAt: 0,
      oldTeams: {},
      pidAlias: {},
      teams: [{
        id: "team-1",
        name: "",
        players: [{ id: "player-1", number: "7", name: playerName, nick: "" }]
      }]
    }]
  };
}

async function openPage(browser, url, options = {}) {
  const context = await browser.newContext({
    acceptDownloads: true,
    colorScheme: options.colorScheme || "light",
    viewport: { width: 375, height: 812 },
    serviceWorkers: "block"
  });
  await context.addInitScript(({ seed, failKey, failOnceKey, failRemoveKey }) => {
    Date.now = () => 1796896800000;
    Math.random = () => 0.123456789;
    for (const [key, value] of Object.entries(seed || {})) localStorage.setItem(key, value);
    if (failKey) {
      const originalSetItem = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key, value) {
        if (key === failKey) throw new DOMException("Quota exceeded", "QuotaExceededError");
        return originalSetItem.call(this, key, value);
      };
    }
    if (failOnceKey) {
      const originalSetItem = Storage.prototype.setItem;
      let failed = false;
      Storage.prototype.setItem = function (key, value) {
        if (key === failOnceKey && !failed) {
          failed = true;
          throw new DOMException("Quota exceeded", "QuotaExceededError");
        }
        return originalSetItem.call(this, key, value);
      };
    }
    if (failRemoveKey) {
      const originalRemoveItem = Storage.prototype.removeItem;
      Storage.prototype.removeItem = function (key) {
        if (key === failRemoveKey) throw new DOMException("Removal failed", "InvalidStateError");
        return originalRemoveItem.call(this, key);
      };
    }
  }, {
    seed: options.seed || {},
    failKey: options.failKey || null,
    failOnceKey: options.failOnceKey || null,
    failRemoveKey: options.failRemoveKey || null
  });
  if (options.missingModule) {
    await context.route("**/shared/storage.v1.js", route => route.fulfill({
      status: 404,
      contentType: "text/plain",
      body: "Not found"
    }));
  }
  const page = await context.newPage();
  await page.clock.install({ time: new Date("2026-12-10T10:00:00Z") });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto(url, { waitUntil: "load" });
  await page.locator("#main").waitFor();
  return { context, page, errors };
}

// 画像を撮る前に、フォントの読み込みと描画の完了を待つ（比較のゆれを減らす）
async function settleForScreenshot(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
}

async function screenshotMain(page) {
  await settleForScreenshot(page);
  return (await page.locator("#main").screenshot({ animations: "disabled", caret: "hide" })).toString("base64");
}

async function snapshot(page) {
  const rawStorage = await page.evaluate(() => Object.fromEntries(
    Object.keys(localStorage).sort()
      .filter(key => /^(tapscore-|team-scorebook-|scorebook-)/.test(key))
      .map(key => [key, localStorage.getItem(key)])
  ));
  const storage = Object.fromEntries(Object.entries(rawStorage).map(([key, value]) => {
    if (key === "tapscore-lastbak") return [key, "<time>"];
    return [key, normalizeRawJson(value)];
  }));
  const screen = await page.locator("#main").innerText();
  const toast = await page.locator("#toast").innerText();
  const screenshot = await screenshotMain(page);
  return { storage, screen, toast, screenshot };
}

function normalizeRawJson(raw) {
  return raw
    .replace(/("(?:at|created|upd|updatedAt)"\s*:\s*)-?\d+/g, '$1"<time>"')
    .replace(/"g[a-z0-9]{8,}"(?=\s*:)/g, '"generated-game"')
    .replace(/(:\s*)"([ptc][a-z0-9]{8,})"(?=\s*[,}])/g, '$1"<generated-id>"');
}

function normalizeTimes(value) {
  if (Array.isArray(value)) return value.map(normalizeTimes);
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [
    /^g[a-z0-9]{8,}$/.test(key) ? "generated-game" : key,
    ["at", "created", "upd", "updatedAt"].includes(key)
      ? "<time>"
      : typeof item === "string" && /^[ptc][a-z0-9]{8,}$/.test(item)
        ? "<generated-id>"
        : normalizeTimes(item)
  ]));
}

// 結果の中の screenshot（snapshot 直下、または exportBackup の page の中）を探す
function screenshotHolder(value) {
  if (!value || typeof value !== "object") return null;
  if (typeof value.screenshot === "string") return value;
  for (const item of Object.values(value)) {
    const holder = screenshotHolder(item);
    if (holder) return holder;
  }
  return null;
}

async function runPair(browser, urls, options, action) {
  const before = await openPage(browser, urls.before, options);
  const after = await openPage(browser, urls.after, options);
  try {
    const [expected, actual] = await Promise.all([
      action(before.page),
      action(after.page)
    ]);
    // 画像だけが違うときは、1回だけ撮り直して比べ直す（それでも違えば下の比較で失敗にする）
    const expectedShot = screenshotHolder(expected);
    const actualShot = screenshotHolder(actual);
    if (expectedShot && actualShot && expectedShot.screenshot !== actualShot.screenshot) {
      expectedShot.screenshot = await screenshotMain(before.page);
      actualShot.screenshot = await screenshotMain(after.page);
    }
    assert.deepEqual(normalizeTimes(actual), normalizeTimes(expected));
    assert.deepEqual(after.errors, [], "changed version raised a JavaScript error");
    return expected;
  } finally {
    await Promise.all([before.context.close(), after.context.close()]);
  }
}

async function recordAndReload(page) {
  await page.locator('[data-act="new"]').click();
  await page.locator("#ng-opp").fill("Rivals");
  await page.locator('[data-act="new-ok"]').click();
  await page.locator('[data-act="tab"][data-tab="score"]').click();
  await page.locator('[data-act="side-set"][data-v="0"]').click();
  await page.locator('[data-act="pitch"][data-k="B"]').click();
  await page.waitForFunction(key => {
    const saved = JSON.parse(localStorage.getItem(key) || "{}");
    return Object.values(saved).some(item => item.ev && item.ev.length);
  }, GAME_KEY);
  await page.reload({ waitUntil: "load" });
  return snapshot(page);
}

async function importBackup(page, incoming) {
  await page.locator("#fin").setInputFiles({
    name: "tapscore-backup.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({
      app: "TapScore",
      kind: "backup",
      v: 2,
      at: 2,
      games: incoming.games,
      roster: incoming.roster
    }))
  });
  await page.waitForFunction(() => document.querySelector("#toast").classList.contains("show"));
  const savedGames = await page.evaluate(key => JSON.parse(localStorage.getItem(key) || "{}"), GAME_KEY);
  assert.ok(savedGames["imported-game"], "backup import did not add its game");
  return snapshot(page);
}

async function exportBackup(page) {
  const downloadPromise = page.waitForEvent("download");
  await page.locator('[data-act="backup"]').click();
  const download = await downloadPromise;
  const stream = await download.createReadStream();
  const chunks = [];
  for await (const chunk of stream) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString("utf8");
  const file = normalizeTimes(JSON.parse(raw));
  assert.equal(file.app, "TapScore");
  assert.ok(file.games["game-one"]);
  return {
    file,
    raw: normalizeRawJson(raw),
    page: await snapshot(page)
  };
}

test("TapScore storage migration matches main for real operations and recovery cases", { timeout: 10 * 60 * 1000 }, async function () {
  const baseRef = process.env.GITHUB_REF === "refs/heads/main"
    ? "HEAD^"
    : `origin/${process.env.GITHUB_BASE_REF || "main"}`;
  const baseline = execFileSync("git", ["show", `${baseRef}:TapScore/index.html`], { cwd: ROOT, encoding: "utf8" });
  const currentServer = await startServer(ROOT);
  const currentOrigin = `http://127.0.0.1:${currentServer.address().port}/TapScore/`;
  const baselineServer = http.createServer(async (req, res) => {
    try {
      const pathname = new URL(req.url, "http://localhost").pathname;
      if (pathname === "/TapScore/" || pathname === "/TapScore/index.html") {
        res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
        res.end(baseline);
        return;
      }
      const upstream = await fetch(`http://127.0.0.1:${currentServer.address().port}${req.url}`);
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
  await listen(baselineServer);
  const urls = {
    before: `http://127.0.0.1:${baselineServer.address().port}/TapScore/`,
    after: currentOrigin
  };
  const browser = await chromium.launch();
  let scenarios = 0;

  try {
    await runPair(browser, urls, {}, recordAndReload);
    scenarios++;

    await runPair(browser, urls, {
      seed: {
        [GAME_KEY]: JSON.stringify(game()),
        [ROSTER_KEY]: JSON.stringify(clubData())
      }
    }, exportBackup);
    scenarios++;

    for (const hasRosterChange of [false, true]) {
      const seed = {
        [GAME_KEY]: JSON.stringify(game()),
        [ROSTER_KEY]: JSON.stringify(clubData())
      };
      const incomingRoster = clubData("Falcons", hasRosterChange ? "New Player" : "Player");
      if (hasRosterChange) incomingRoster.clubs[0].teams[0].players[0].id = "player-2";
      await runPair(browser, urls, { seed }, page => importBackup(page, {
        games: game("imported-game", "Imported game", 2),
        roster: incomingRoster
      }));
      scenarios++;
    }

    const importFailureSeed = {
      [GAME_KEY]: JSON.stringify(game()),
      [ROSTER_KEY]: JSON.stringify(clubData())
    };
    const importFailureRoster = clubData("Falcons", "New Player");
    importFailureRoster.clubs[0].teams[0].players[0].id = "player-2";
    await runPair(browser, urls, {
      seed: importFailureSeed,
      failOnceKey: ROSTER_KEY
    }, async page => {
      await page.locator("#fin").setInputFiles({
        name: "tapscore-import-failure.json",
        mimeType: "application/json",
        buffer: Buffer.from(JSON.stringify({
          app: "TapScore",
          kind: "backup",
          v: 2,
          at: 2,
          games: game("imported-game", "Imported game", 2),
          roster: importFailureRoster
        }))
      });
      await page.waitForFunction(() => document.querySelector("#toast").innerText.includes("控えファイルを開けませんでした"));
      assert.equal(await page.evaluate(key => localStorage.getItem(key), GAME_KEY), importFailureSeed[GAME_KEY]);
      assert.equal(await page.evaluate(key => localStorage.getItem(key), ROSTER_KEY), importFailureSeed[ROSTER_KEY]);
      return snapshot(page);
    });
    scenarios++;

    await runPair(browser, urls, {}, async page => {
      await page.locator('[data-act="roster"]').first().click();
      await page.locator("#rs-club").fill("Falcons");
      await page.locator('[data-act="rs-addrow"]').click();
      await page.locator('[data-rs="number"][data-i="0"]').fill("8");
      await page.locator('[data-rs="name"][data-i="0"]').fill("New Player");
      await page.locator('[data-act="rs-save"]').click();
      await page.waitForFunction(key => JSON.parse(localStorage.getItem(key) || "null")?.clubs?.[0]?.teams?.[0]?.players?.length === 1, ROSTER_KEY);
      await page.locator('[data-act="rs-back"]').click();
      await page.locator('[data-act="roster"]').first().click();
      await page.locator('[data-rs="name"][data-i="0"]').fill("Updated Player");
      await page.locator('[data-act="rs-save"]').click();
      const state = await snapshot(page);
      assert.match(state.storage[ROSTER_KEY], /Updated Player/);
      return state;
    });
    scenarios++;

    const prefStorage = {
      [GAME_KEY]: JSON.stringify(game()),
      [ROSTER_KEY]: JSON.stringify(clubData()),
      "tapscore-prefs": JSON.stringify({ inn: 7, mode: "pitch", team: "", own: "", plim: 0, formUrl: "" }),
      "tapscore-tour-seen": "1",
      "tapscore-tours-seen": JSON.stringify({ demo: 1 })
    };
    await runPair(browser, urls, { seed: prefStorage }, async page => {
      await page.locator('[data-act="open"]').first().click();
      await page.locator('[data-act="tab"][data-tab="lineup"]').click();
      await page.locator('[data-act="gset"]').first().click();
      await page.locator('[data-act="gs-inn"][data-v="5"]').click();
      await page.locator('[data-act="gs-ok"]').click();
      return snapshot(page);
    });
    scenarios++;

    await runPair(browser, urls, {
      seed: { [GAME_KEY]: JSON.stringify(game()) },
      failKey: GAME_KEY
    }, async page => {
      await page.locator('[data-act="open"]').first().click();
      await page.locator('[data-act="pitch"][data-k="B"]').click();
      await page.waitForFunction(() => document.querySelector(".banner.err"));
      const state = await snapshot(page);
      assert.match(state.screen, /記録をこの端末に保存できていません/);
      assert.doesNotMatch(state.storage[GAME_KEY], /"ev":\[\{"t":"p"/);
      return state;
    });
    scenarios++;

    const backupGames = game("recovered-game", "Recovered game", 2);
    const malformed = "{broken-game-data";
    await runPair(browser, urls, {
      seed: {
        [GAME_KEY]: malformed,
        [GAME_KEY + ".bak"]: JSON.stringify({ at: 1, games: backupGames })
      }
    }, async page => {
      await page.waitForFunction(key => localStorage.getItem(key + ".broken") === "{broken-game-data", GAME_KEY);
      assert.equal(await page.evaluate(key => localStorage.getItem(key), GAME_KEY), malformed);
      return snapshot(page);
    });
    scenarios++;

    const legacyBackup = JSON.stringify({ at: 1, games: game("legacy-backup-game", "Legacy backup", 2) });
    await runPair(browser, urls, {
      seed: { "team-scorebook-games.bak": legacyBackup }
    }, async page => {
      await page.waitForFunction(key => JSON.parse(localStorage.getItem(key) || "{}")["legacy-backup-game"], GAME_KEY);
      assert.equal(await page.evaluate(() => localStorage.getItem("team-scorebook-games.bak")), legacyBackup);
      return snapshot(page);
    });
    scenarios++;

    await runPair(browser, urls, {
      seed: {
        [GAME_KEY]: JSON.stringify(game()),
        "team-scorebook-games.bak": legacyBackup
      },
      failRemoveKey: "team-scorebook-games.bak"
    }, async page => {
      await page.locator('[data-act="open"]').first().click();
      await page.locator('[data-act="pitch"][data-k="B"]').click();
      await page.locator(".banner").filter({
        hasText: "以前の記録を新しい保存先へ移せませんでした"
      }).waitFor();
      assert.equal(await page.evaluate(() => localStorage.getItem("team-scorebook-games.bak")), legacyBackup);
      return snapshot(page);
    });
    scenarios++;

    const legacyGames = JSON.stringify(game("legacy-game", "Legacy game", 3));
    await runPair(browser, urls, { seed: { "team-scorebook-games": legacyGames } }, async page => {
      await page.waitForFunction(key => localStorage.getItem(key) !== null, GAME_KEY);
      return snapshot(page);
    });
    scenarios++;

    await runPair(browser, urls, {
      seed: { [GAME_KEY]: legacyGames, "team-scorebook-games": legacyGames }
    }, async page => {
      await page.waitForFunction(() => localStorage.getItem("team-scorebook-games") === null);
      return snapshot(page);
    });
    scenarios++;

    const conflictingGames = JSON.stringify(game("conflict-game", "Conflicting game", 4));
    await runPair(browser, urls, {
      seed: { [GAME_KEY]: legacyGames, "team-scorebook-games": conflictingGames }
    }, async page => {
      await page.locator(".banner").filter({ hasText: "以前の保存先に、別の記録が残っています" }).waitFor();
      await page.locator('[data-act="backup-legacy"]').click();
      await page.waitForFunction(() => document.querySelector("#toast").classList.contains("show"));
      assert.equal(await page.evaluate(key => localStorage.getItem(key), GAME_KEY), legacyGames);
      assert.equal(await page.evaluate(() => localStorage.getItem("team-scorebook-games")), conflictingGames);
      return snapshot(page);
    });
    scenarios++;

    await runPair(browser, urls, { missingModule: true }, recordAndReload);
    scenarios++;

    await runPair(browser, urls, {
      colorScheme: "dark",
      seed: {
        [GAME_KEY]: JSON.stringify(game()),
        [ROSTER_KEY]: JSON.stringify(clubData()),
        "tapscore-prefs": JSON.stringify({ inn: 5, mode: "pitch", team: "", own: "", plim: 0, formUrl: "" }),
        "tapscore-tour-seen": "1",
        "tapscore-tours-seen": JSON.stringify({ demo: 1 })
      }
    }, snapshot);
    scenarios++;

    assert.equal(scenarios, 16, "unexpected comparison scenario count");
    console.log(`TapScore: ${scenarios} paired scenarios; storage, screen, and screenshot differences: 0.`);
  } finally {
    await browser.close();
    await close(baselineServer);
    await close(currentServer);
  }
});

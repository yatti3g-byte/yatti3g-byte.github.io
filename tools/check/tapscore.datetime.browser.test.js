import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import http from "node:http";
import { test } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";
import { tapscoreTerms } from "./tapscore-terms.mjs";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const TIMEZONES = ["Asia/Tokyo", "America/Los_Angeles"];
const TIMES = ["00:30", "08:59", "12:00", "23:59"];
const DATES = ["2026-01-31", "2026-12-31", "2028-02-29", "2028-03-01", "2027-03-14", "2027-11-07"];
const GAME_KEY = "tapscore-games-v1";
const ROSTER_KEY = "tapscore-clubs-v1";
const STORY_OFFSETS = [52, 45, 38, 31, 24, 17, 10, 3];

function shiftDate(value, days) {
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + days));
  return [date.getUTCFullYear(), String(date.getUTCMonth() + 1).padStart(2, "0"), String(date.getUTCDate()).padStart(2, "0")].join("-");
}

function wallTime(value, time, timezone) {
  const [year, month, day] = value.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  const desired = Date.UTC(year, month - 1, day, hour, minute);
  let epoch = desired;
  for (let attempt = 0; attempt < 4; attempt++) {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23"
    }).formatToParts(new Date(epoch));
    const actual = Object.fromEntries(parts.map(part => [part.type, part.value]));
    epoch += desired - Date.UTC(+actual.year, +actual.month - 1, +actual.day, +actual.hour, +actual.minute);
  }
  return epoch;
}

function dateAt(epoch, timezone) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(new Date(epoch));
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function formatJapaneseDate(value) {
  const [year, month, day] = value.split("-").map(Number);
  return `${year}年${month}月${day}日`;
}

function listen(server) {
  return new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
}

function close(server) {
  return new Promise(resolve => server.close(resolve));
}

async function withoutBackupNote(page) {
  return page.locator("#main").evaluate(main => {
    const copy = main.cloneNode(true);
    copy.querySelectorAll(".bknote, .langs").forEach(note => note.remove()); // .langs：言語の切りかえ（main の版にまだないことがある）
    return copy.innerText;
  });
}

async function storageSnapshot(page) {
  return page.evaluate(() => Object.fromEntries(
    Object.keys(localStorage).sort()
      .filter(key => key.startsWith("tapscore-"))
      .map(key => [key, localStorage.getItem(key)])
  ));
}

async function resetForDate(page, url, epoch) {
  await page.clock.setFixedTime(new Date(epoch));
  await page.goto(url, { waitUntil: "load" });
  await page.locator("#main").waitFor();
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "load" });
  await page.locator('[data-act="demo"]').waitFor();
}

async function createStory(page) {
  await page.locator('[data-act="demo"]').click();
  await page.locator('#tour [data-tour="end"]').click();
  await page.locator(".goal").waitFor();
  const result = await page.evaluate(() => {
    const games = JSON.parse(localStorage.getItem("tapscore-games-v1") || "{}");
    const roster = JSON.parse(localStorage.getItem("tapscore-clubs-v1") || "{}");
    const story = Object.values(games).filter(game => game.story).sort((a, b) => a.date.localeCompare(b.date));
    const player = (roster.clubs || []).flatMap(club => club.teams || [])
      .flatMap(team => team.players || []).find(item => item.name === "大西");
    return {
      storyDates: story.map(game => game.date),
      taskEpoch: player && player.gupd,
      screen: document.querySelector("#main").innerText
    };
  });
  assert.equal(result.storyDates.length, STORY_OFFSETS.length, "the demo should create all eight story games");
  assert.match(result.screen, /今の課題/);
  return result;
}

async function createNewGame(page, date) {
  await page.reload({ waitUntil: "load" });
  await page.locator('[data-act="new"]').click();
  await page.locator("#ng-opp").fill("Date test opponents");
  const prompt = await page.locator("#sheet .sum").innerText();
  assert.ok(prompt.includes(formatJapaneseDate(date)), `new game prompt should show ${date}`);
  await page.locator('[data-act="new-ok"]').click();
  await page.locator('[data-act="tab"][data-tab="score"]').click();
  await page.locator('[data-act="side-set"][data-v="0"]').click();
  await page.locator('[data-act="pitch"][data-k="B"]').click();
  await page.waitForFunction(key => Object.values(JSON.parse(localStorage.getItem(key) || "{}"))
    .some(game => !game.sample && game.date && game.ev && game.ev.length), GAME_KEY);
  const gameDate = await page.evaluate(key => {
    const games = JSON.parse(localStorage.getItem(key) || "{}");
    return Object.values(games).find(game => !game.sample && game.teams && game.teams[0] === "自チーム")?.date ||
      Object.values(games).filter(game => !game.sample).sort((a, b) => b.created - a.created)[0]?.date;
  }, GAME_KEY);
  assert.equal(gameDate, date);
  return prompt;
}

async function playerCardText(page) {
  await page.reload({ waitUntil: "load" });
  const home = await withoutBackupNote(page);
  assert.ok(home.includes(formatJapaneseDate((await page.evaluate(key => {
    const games = JSON.parse(localStorage.getItem(key) || "{}");
    return Object.values(games).filter(game => !game.sample).sort((a, b) => b.created - a.created)[0].date;
  }, GAME_KEY)))));
  await page.locator('[data-act="players"]').click();
  await page.locator(".pgrid").waitFor();
  await page.locator('[data-act="p-open"]').filter({ hasText: "大西" }).click();
  const detail = await withoutBackupNote(page);
  assert.match(detail, /今の課題/);
  return { home, detail };
}

async function exportRoster(page) {
  await page.reload({ waitUntil: "load" });
  await page.locator('[data-act="roster"]').click();
  await page.locator('[data-act="rs-club"]').filter({ hasText: "サンプルベアーズ" }).click();
  const downloadPromise = page.waitForEvent("download");
  await page.locator('[data-act="rs-export"]').click();
  const download = await downloadPromise;
  return download.suggestedFilename();
}

async function timeStep(page, date, time, timezone, backupTime) {
  const now = wallTime(date, time, timezone);
  await page.clock.setFixedTime(new Date(now));
  const prompt = await createNewGame(page, date);
  const screens = await playerCardText(page);
  const csvName = await exportRoster(page);
  const backupDate = backupTime === "same-day" ? date : shiftDate(date, -1);
  const backupClock = backupTime === "same-day" ? "00:10" : "23:00";
  const backupEpoch = wallTime(backupDate, backupClock, timezone);
  await page.reload({ waitUntil: "load" });
  await page.evaluate(value => localStorage.setItem("tapscore-lastbak", JSON.stringify(value)), backupEpoch);
  await page.reload({ waitUntil: "load" });
  const backupNote = await page.locator(".bknote").innerText();
  const screen = await withoutBackupNote(page);
  return {
    prompt,
    home: screens.home,
    player: screens.detail,
    csvName,
    backupNote,
    screen,
    storage: await storageSnapshot(page)
  };
}

function comparable(result) {
  const { backupNote, ...rest } = result;
  return rest;
}

async function makePage(browser, timezone, url, errors, initialEpoch) {
  const context = await browser.newContext({
    acceptDownloads: true,
    timezoneId: timezone,
    viewport: { width: 375, height: 812 },
    serviceWorkers: "block"
  });
  await context.addInitScript(() => {
    let state = Number(sessionStorage.getItem("__tapscore-date-random") || "123456789");
    Math.random = () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      sessionStorage.setItem("__tapscore-date-random", String(state));
      return state / 4294967296;
    };
  });
  const page = await context.newPage();
  page.on("pageerror", error => errors.push(error.message));
  await page.clock.install({ time: new Date(initialEpoch) });
  await page.goto(url, { waitUntil: "load" });
  return { context, page };
}

async function compareStep(browser, before, after, date, time, timezone, backupTime = "previous-day") {
  const [expected, actual] = await Promise.all([
    timeStep(before, date, time, timezone, backupTime),
    timeStep(after, date, time, timezone, backupTime)
  ]);
  assert.deepEqual(comparable(actual), comparable(expected),
    `TapScore changed outside backup-note day wording for ${timezone} ${date} ${time}`);
  const expectedLabel = backupTime === "same-day" ? "今日" : "1日前";
  assert.match(actual.backupNote, new RegExp(`控えファイルを作った日（${expectedLabel}）`),
    `backup note should count calendar days for ${timezone} ${date} ${time}`);
  assert.match(actual.csvName, new RegExp(`_${date.replace(/-/g, "")}\\.csv$`));
  return actual;
}

async function blockDatetimeScript(context) {
  const handler = route => route.fulfill({
    status: 404,
    contentType: "text/plain",
    body: "Not found"
  });
  await context.route("**/shared/datetime.v1.js", handler);
  return () => context.unroute("**/shared/datetime.v1.js", handler);
}

test("TapScore date handling matches main across local dates, times, timezones, and missing shared code", { timeout: 20 * 60 * 1000 }, async function () {
  const baseRef = process.env.GITHUB_REF === "refs/heads/main"
    ? "HEAD^"
    : `origin/${process.env.GITHUB_BASE_REF || "main"}`;
  const baseline = tapscoreTerms(execFileSync("git", ["show", `${baseRef}:TapScore/index.html`], { cwd: ROOT, encoding: "utf8" }));
  const currentServer = await startServer(ROOT);
  const currentOrigin = `http://127.0.0.1:${currentServer.address().port}`;
  const baselineServer = http.createServer(async (req, res) => {
    try {
      const pathname = new URL(req.url, "http://localhost").pathname;
      if (pathname === "/TapScore/" || pathname === "/TapScore/index.html") {
        res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
        res.end(baseline);
        return;
      }
      // TapScore を入口・app.css・app.js に分けたので、入口以外の TapScore/ の中のファイルも main の版から出す
      // （そうしないと、main の入口が今の版の app.js を読んでしまい、違いを見つけられない）
      if (pathname.startsWith("/TapScore/")) {
        let body = null;
        try { body = execFileSync("git", ["show", `${baseRef}:${decodeURIComponent(pathname.slice(1))}`], { cwd: ROOT, maxBuffer: 64 * 1024 * 1024 }); } catch {}
        // 使い方ページの呼び名を「使い方」にそろえた（横断点検 X-04）。main の版にまだないときだけ、同じ直しを当てて比べる
        if (body && pathname === "/TapScore/app.js") body = Buffer.from(tapscoreTerms(body.toString("utf8").replace("'home.help':'使い方・Q&A'", "'home.help':'使い方'")));
        // 用語をカタカナにそろえた（横断点検 PR8）。main の版にも同じ置きかえを当てて比べる
        if (!body) { res.writeHead(404, { "cache-control": "no-store" }); res.end("not in base"); return; }
        const type = pathname.endsWith(".js") ? "application/javascript; charset=utf-8" : pathname.endsWith(".css") ? "text/css; charset=utf-8" : "application/octet-stream";
        res.writeHead(200, { "content-type": type, "cache-control": "no-store" });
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
  await listen(baselineServer);
  const urls = {
    before: `http://127.0.0.1:${baselineServer.address().port}/TapScore/`,
    after: `${currentOrigin}/TapScore/`
  };
  const browser = await chromium.launch();
  let mainComparisons = 0;
  let fallbackComparisons = 0;
  let sameDayChecks = 0;
  const allErrors = [];

  try {
    for (const timezone of TIMEZONES) {
      const initialEpoch = wallTime(DATES[0], TIMES[0], timezone);
      const before = await makePage(browser, timezone, urls.before, allErrors, initialEpoch);
      const after = await makePage(browser, timezone, urls.after, allErrors, initialEpoch);
      try {
        for (const date of DATES) {
          const epoch = wallTime(date, TIMES[0], timezone);
          await Promise.all([
            resetForDate(before.page, urls.before, epoch),
            resetForDate(after.page, urls.after, epoch)
          ]);
          const [storyBefore, storyAfter] = await Promise.all([
            createStory(before.page),
            createStory(after.page)
          ]);
          const expectedStoryDates = STORY_OFFSETS.map(offset => shiftDate(date, -offset));
          assert.deepEqual(storyAfter.storyDates, expectedStoryDates);
          assert.deepEqual(storyAfter.storyDates, storyBefore.storyDates,
            `story dates changed for ${timezone} ${date}`);
          assert.equal(dateAt(storyAfter.taskEpoch, timezone), expectedStoryDates[4]);
          assert.equal(dateAt(storyBefore.taskEpoch, timezone), expectedStoryDates[4]);
          assert.deepEqual(storyAfter, storyBefore,
            `sample and player-card state changed for ${timezone} ${date}`);

          for (const time of TIMES) {
            await compareStep(browser, before.page, after.page, date, time, timezone);
            mainComparisons++;
          }
          if (date === "2027-03-14") {
            await compareStep(browser, before.page, after.page, date, "23:50", timezone, "same-day");
            sameDayChecks++;
          }
        }

        const fallbackDate = timezone === "America/Los_Angeles" ? "2027-03-14" : "2028-02-29";
        const fallbackTime = timezone === "America/Los_Angeles" ? "08:59" : "12:00";
        const fallbackEpoch = wallTime(fallbackDate, fallbackTime, timezone);
        const unroute = await blockDatetimeScript(after.context);
        try {
          await Promise.all([
            resetForDate(before.page, urls.before, fallbackEpoch),
            resetForDate(after.page, urls.after, fallbackEpoch)
          ]);
          const [storyBefore, storyAfter] = await Promise.all([
            createStory(before.page),
            createStory(after.page)
          ]);
          assert.deepEqual(storyAfter, storyBefore, `missing-module sample fallback changed for ${timezone}`);
          assert.deepEqual(storyAfter.storyDates, STORY_OFFSETS.map(offset => shiftDate(fallbackDate, -offset)));
          await compareStep(browser, before.page, after.page, fallbackDate, fallbackTime, timezone);
          fallbackComparisons++;
        } finally {
          await unroute();
        }
      } finally {
        await Promise.all([before.context.close(), after.context.close()]);
      }
    }

    assert.deepEqual(allErrors, [], "TapScore raised a JavaScript error");
    assert.equal(mainComparisons, TIMEZONES.length * DATES.length * TIMES.length);
    assert.equal(fallbackComparisons, TIMEZONES.length);
    assert.equal(sameDayChecks, TIMEZONES.length);
    console.log(`TapScore datetime: ${mainComparisons} main comparisons, ${fallbackComparisons} missing-module comparisons, ${sameDayChecks} same-day backup-note checks; non-note differences: 0.`);
  } finally {
    await browser.close();
    await close(baselineServer);
    await close(currentServer);
  }
});

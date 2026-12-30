import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import http from "node:http";
import { test } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const TIMEZONES = ["Asia/Tokyo", "America/Los_Angeles"];
const TIMES = ["00:30", "08:59", "12:00", "23:59"];
const DATES = ["2026-03-01", "2027-01-01", "2028-03-01", "2026-12-07"];
const RULES = [
  { rule: "gakudo", cls: "", week: 210, day: 70 },
  { rule: "gakudo", cls: "low", week: 180, day: 60 },
  { rule: "chu", cls: "", week: 350, day: 100 },
  { rule: "koko", cls: "", week: 500 },
  { rule: "boys", cls: "", day: 80 },
  { rule: "little", cls: "minor", day: 75 },
  { rule: "little", cls: "major", day: 85 },
  { rule: "little", cls: "inter", day: 95 },
  { rule: "custom", cls: "", week: 100, day: 80 }
];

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

function fixtureFor(profile, date) {
  const players = [];
  const outings = [];
  let id = 0;
  function addPlayer(role, records = []) {
    const pid = `p${id++}`;
    players.push({ id: pid, name: `${role}-${pid}`, no: String(id), cls: profile.cls });
    for (const [offset, n] of records) {
      outings.push({
        id: `o${outings.length}`,
        pid,
        date: shiftDate(date, offset),
        n,
        opp: "Test"
      });
    }
    return pid;
  }

  addPlayer("two-day", [[-2, 45], [-1, 45]]);
  addPlayer("three-day", [[-3, 30], [-2, 30], [-1, 30]]);
  addPlayer("four-day", [[-4, 20], [-3, 20], [-2, 20], [-1, 20]]);
  addPlayer("rest-before", [[-1, 40]]);
  addPlayer("rest-after", [[0, 40]]);

  function addWeekly(role, total) {
    if (total == null) return;
    const first = Math.floor(total / 2);
    addPlayer(role, [[-6, first], [-1, total - first]]);
  }
  addWeekly("week-before", profile.week == null ? null : profile.week - 1);
  addWeekly("week-over", profile.week == null ? null : profile.week + 1);

  let overRecords;
  if (profile.day != null) {
    overRecords = [[0, profile.day + 1]];
  } else if (profile.week != null) {
    overRecords = [[-6, 300], [0, profile.week - 299]];
  } else {
    overRecords = [[-1, 40]];
  }
  addPlayer("limit-over", overRecords);

  const livePlayer = addPlayer("live", []);
  const liveId = "live-session";
  outings.push({ id: `o${outings.length}`, pid: livePlayer, date, n: 32, opp: "Test game", sid: liveId });
  return {
    v: 1,
    rule: profile.rule,
    custom: { day: "80", two: "120", week: "100" },
    players,
    outings,
    live: { id: liveId, date, opp: "Test game", cur: livePlayer, hist: [livePlayer] }
  };
}

function listen(server) {
  return new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
}

function close(server) {
  return new Promise(resolve => server.close(resolve));
}

// ポップアップを閉じると、shared/popup.v1.js が足した履歴を1つ戻す。戻り終わる前に次のページを開くと、その移動が取り消されるので待つ
const historySettled = page => page.waitForFunction(() => !(history.state && history.state.dtPopup));

async function snapshot(page) {
  const board = await page.locator(".plist").innerText();
  await page.locator('[data-act="shareBoard"]').click();
  const text = await page.locator("#sheet textarea").inputValue();
  await page.locator('#sheet [data-act="close"]').click();
  return { board, text };
}

async function runCase(page, url, fixture, epoch) {
  if (!page.__pitchCountClockInstalled) {
    await page.clock.install({ time: new Date(epoch) });
    page.__pitchCountClockInstalled = true;
  } else {
    await page.clock.setFixedTime(new Date(epoch));
  }
  await page.goto(`${url}?fixture=${encodeURIComponent(JSON.stringify(fixture))}`);
  await page.waitForSelector('[data-act="tab"][data-v="board"]');
  await page.locator('[data-act="tab"][data-v="board"]').click();
  await page.waitForFunction(count => document.querySelectorAll(".pc").length === count, fixture.players.length);

  const days = [];
  days.push(await snapshot(page));
  for (const direction of [-1, 1, 1]) {
    await page.locator(`[data-act="day"][data-v="${direction}"]`).click();
    days.push(await snapshot(page));
  }

  await page.locator('[role="tab"][data-act="tab"][data-v="count"]').click();
  await page.locator('[data-act="finish"]').click();
  await page.locator('#sheet [data-act="yes"]').click();
  const gameSummary = await page.locator("#sheet textarea").inputValue();
  await page.locator('#sheet [data-act="close"]').click();
  await historySettled(page);
  return { days, gameSummary };
}

test("PitchCount matches the base version across rule, date, time, and timezone cases", { timeout: 15 * 60 * 1000 }, async function () {
  const baseRef = process.env.GITHUB_REF === "refs/heads/main"
    ? "HEAD^"
    : `origin/${process.env.GITHUB_BASE_REF || "main"}`;
  const baseline = execFileSync("git", ["show", `${baseRef}:PitchCount/index.html`], { cwd: ROOT, encoding: "utf8" });
  const currentServer = await startServer(ROOT);
  const currentOrigin = `http://127.0.0.1:${currentServer.address().port}`;
  const baselineServer = http.createServer(async (req, res) => {
    try {
      const pathname = new URL(req.url, "http://localhost").pathname;
      if (pathname === "/PitchCount/" || pathname === "/PitchCount/index.html") {
        res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
        res.end(baseline);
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
  const baselineOrigin = `http://127.0.0.1:${baselineServer.address().port}/PitchCount/`;
  const currentUrl = `${currentOrigin}/PitchCount/`;
  const browser = await chromium.launch();
  let cases = 0;
  let comparisons = 0;

  try {
    // 時間を短くするため、タイムゾーンとルールの組を4つに分けて同時に比べる（組み合わせの数は同じ。下の件数の確認で確かめる）
    const half = Math.ceil(RULES.length / 2);
    const lanes = TIMEZONES.flatMap(timezone => [RULES.slice(0, half), RULES.slice(half)].map((rules, i) => ({ timezone, rules, first: i === 0 })));
    await Promise.all(lanes.map(async ({ timezone, rules, first }) => {
      const context = await browser.newContext({
        timezoneId: timezone,
        viewport: { width: 375, height: 844 },
        serviceWorkers: "block"
      });
      await context.addInitScript(() => {
        const fixture = new URLSearchParams(location.search).get("fixture");
        if (fixture) localStorage.setItem("pitchcount-v1", JSON.stringify(JSON.parse(fixture)));
      });
      const before = await context.newPage();
      const after = await context.newPage();
      const errors = [];
      before.on("pageerror", error => errors.push(`base: ${error.message}`));
      after.on("pageerror", error => errors.push(`changed: ${error.message}`));

      for (const profile of rules) {
        for (const date of DATES) {
          for (const time of TIMES) {
            const fixture = fixtureFor(profile, date);
            const epoch = wallTime(date, time, timezone);
            await Promise.all([
              runCase(before, baselineOrigin, fixture, epoch),
              runCase(after, currentUrl, fixture, epoch)
            ]).then(([expected, actual]) => {
              const label = JSON.stringify({ timezone, date, time, rule: profile.rule, class: profile.cls });
              assert.deepEqual(actual, expected, `PitchCount behavior changed for ${label}`);
              comparisons += expected.days.length * 2 + 1;
            });
            cases++;
          }
        }
      }
      if (first && timezone === "Asia/Tokyo") {
        const fixture = fixtureFor(RULES[0], "2028-03-01");
        const epoch = wallTime("2028-03-01", "00:30", timezone);
        await after.route("**/shared/datetime.v1.js", route => route.fulfill({
          status: 200,
          contentType: "application/javascript",
          body: ""
        }));
        const [expected, actual] = await Promise.all([
          runCase(before, baselineOrigin, fixture, epoch),
          runCase(after, currentUrl, fixture, epoch)
        ]);
        assert.deepEqual(actual, expected, "PitchCount behavior changed without datetime.v1.js");
        comparisons += expected.days.length * 2 + 1;
      }
      assert.deepEqual(errors, [], `Browser errors in ${timezone}`);
      await context.close();
    }));
  } finally {
    await browser.close();
    await close(baselineServer);
    await close(currentServer);
  }

  assert.equal(cases, RULES.length * DATES.length * TIMES.length * TIMEZONES.length);
  console.log(`PitchCount comparison: ${cases} scenarios, ${comparisons} output comparisons, 0 differences; fallback without datetime.v1.js matched.`);
});

test("PitchCount renders sample records in the existing save format", { timeout: 60 * 1000 }, async function () {
  const server = await startServer(ROOT);
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({
      timezoneId: "Asia/Tokyo",
      viewport: { width: 375, height: 844 },
      serviceWorkers: "block"
    });
    const page = await context.newPage();
    await page.clock.install({ time: new Date("2026-02-28T15:30:00Z") });
    await page.goto(`http://127.0.0.1:${server.address().port}/PitchCount/`);
    await page.locator('[data-act="rule"][data-v="gakudo"]').click();
    await page.locator('[data-act="tour"]').click();
    await page.waitForFunction(() => document.querySelectorAll(".plist .pc").length === 3);

    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("pitchcount-v1")));
    assert.equal(saved.players.length, 3);
    assert.equal(saved.outings.length, 4);
    assert.ok(saved.players.every(player => player.sample === true));
    assert.ok(saved.outings.every(outing => outing.sample === true));

    await page.keyboard.press("Escape");
    await page.locator('[role="tab"][data-act="tab"][data-v="history"]').click();
    assert.equal(await page.locator(".hrow").count(), 4);
    await page.locator('[role="tab"][data-act="tab"][data-v="board"]').click();
    assert.equal(await page.locator(".plist .pc").count(), 3);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await context.close();
  } finally {
    await browser.close();
    await close(server);
  }
});

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const source = fs.readFileSync(path.join(__dirname, "..", "..", "shared", "datetime.v1.js"), "utf8");

function createApi(fixedTimestamp) {
  const NativeDate = Date;
  class FakeDate extends NativeDate {
    constructor(...args) {
      super(...(args.length ? args : [fixedTimestamp]));
    }
  }
  const window = {};
  vm.runInNewContext(source, { window, Date: FakeDate });
  return window.DTDateTime;
}

test("todayLocal uses the local calendar at 00:30, 08:59, and 23:59", function () {
  for (const wallClock of [
    [2026, 11, 6, 0, 30],
    [2026, 11, 6, 8, 59],
    [2026, 11, 6, 23, 59]
  ]) {
    const timestamp = new Date(wallClock[0], wallClock[1], wallClock[2], wallClock[3], wallClock[4], 0, 0).getTime();
    const api = createApi(timestamp);
    assert.equal(api.todayLocal(), "2026-12-06");
  }
});

test("parseLocalDate creates local midnight and rejects invalid forms", function () {
  const api = createApi(Date.now());
  const date = api.parseLocalDate("2028-02-29");
  assert.ok(date);
  assert.equal(date.getFullYear(), 2028);
  assert.equal(date.getMonth(), 1);
  assert.equal(date.getDate(), 29);
  assert.equal(date.getHours(), 0);
  assert.equal(api.parseLocalDate("2026-2-29"), null);
  assert.equal(api.parseLocalDate("2026-02-29"), null);
  assert.equal(api.parseLocalDate("2026-12-06T00:00:00"), null);
});

test("month, year, and leap-day boundaries are calculated locally", function () {
  const api = createApi(Date.now());
  assert.equal(api.addDays("2028-02-28", 1), "2028-02-29");
  assert.equal(api.addDays("2028-02-29", 1), "2028-03-01");
  assert.equal(api.addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(api.addDays("2026-12-01", -1), "2026-11-30");
  assert.equal(api.daysBetween("2028-02-28", "2028-03-01"), 2);
  assert.equal(api.daysBetween("2026-12-31", "2027-01-01"), 1);
  assert.equal(api.daysBetween("2028-02-29", "2028-02-28"), -1);
});

test("HHMM parsing and formatting cover boundaries", function () {
  const api = createApi(Date.now());
  assert.equal(api.parseHHMM("00:00"), 0);
  assert.equal(api.parseHHMM("23:59"), 1439);
  assert.equal(api.parseHHMM("24:00"), 1440);
  assert.equal(api.parseHHMM("9:30"), null);
  assert.equal(api.parseHHMM("23:60"), null);
  assert.equal(api.parseHHMM("24:01"), null);
  assert.equal(api.formatHHMM(0), "00:00");
  assert.equal(api.formatHHMM(1439), "23:59");
  assert.equal(api.formatHHMM(1440), "翌00:00");
  assert.equal(api.formatHHMM(1450), "翌00:10");
  assert.equal(api.formatHHMM(-1), "");
  assert.equal(api.formatHHMM(NaN), "");
  assert.equal(api.formatHHMM("570"), "");
});

test("CoachSync flow examples keep the same minute calculations", function () {
  const api = createApi(Date.now());
  const start = api.parseHHMM("09:00");
  assert.equal(start, 540);
  assert.equal(api.formatHHMM(start), "09:00");
  assert.equal(api.formatHHMM(start + 15), "09:15");
  assert.equal(api.formatHHMM(start + 15 + 5), "09:20");
  assert.equal(api.formatHHMM(start + 15 + 5 + 45), "10:05");
  assert.equal(api.formatHHMM(start + 15 + 5 + 45 + 10), "10:15");
  assert.equal(api.formatHHMM(start + 15 + 5 + 45 + 10 + 5), "10:20");
  assert.equal(Math.floor(45 / 4), 11);
  assert.equal(45 - Math.floor(45 / 4) * 4, 1);
  assert.equal(api.formatHHMM(start + 45), "09:45");
});

test("local date formatting and invalid operations return safe values", function () {
  const api = createApi(Date.now());
  assert.equal(api.formatDateJa("2026-12-06"), "12月6日（日）");
  assert.equal(api.formatDateJa("2026-12-07"), "12月7日（月）");
  assert.equal(api.formatDateJa("2026-02-29"), "");
  assert.equal(api.addDays("2026-02-29", 1), "");
  assert.equal(api.daysBetween("2026-02-29", "2026-03-01"), null);
  assert.equal(api.toLocalDateString(new Date(NaN)), "");
});

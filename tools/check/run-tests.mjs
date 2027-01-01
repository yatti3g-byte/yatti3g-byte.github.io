// 自動テストをまとめて動かす。
//   npm run test                    すべて
//   npm run test -- --group=1/3     3つに分けたうちの1つ目だけ（GitHub Actions で同時に動かすため。全部の組を合わせると、すべてになる）
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

// ブラウザを使わないテスト。3つのタイムゾーンで動かす
const TIMEZONES = ["Asia/Tokyo", "UTC", "America/Los_Angeles"];
const UNIT = [
  "datetime.v1.test.js",
  "storage.v1.test.js",
  "share.v1.test.js",
  "qr.v1.test.js",
  "apps.test.js",
  "playread.test.js",
  "tapscorebook.test.js",
  "baseballdecode-positioning.test.js",
  "run-tests.test.js"
];

// ブラウザを使うテスト。数字はかかる時間の目安（秒）で、組の長さをそろえるためだけに使う
const BROWSER = {
  "pitchcount.datetime.browser.test.js": 160,
  "tapscore.datetime.browser.test.js": 120,
  "share-rest.browser.test.js": 79,
  "ai-consult-share.browser.test.js": 66,
  "popup.browser.test.js": 130,
  "tapscore.i18n.browser.test.js": 58,
  "baseballdecode-i18n.browser.test.js": 49,
  "bd-coachsync.browser.test.js": 46,
  "coachsync.i18n.browser.test.js": 10,
  "coachsync.lang.browser.test.js": 5,
  "coachsync.en.text.browser.test.js": 5,
  "coachsync.en.ui.browser.test.js": 15,
  "coachsync.entry.browser.test.js": 50,
  "coachsync.es.text.browser.test.js": 5,
  "coachsync.es.ui.browser.test.js": 15,
  "pitchcount.i18n.browser.test.js": 44,
  "baseballdecode-ui.browser.test.js": 26,
  "series-share.browser.test.js": 25,
  "share-apps.browser.test.js": 20,
  "tapscore.storage.browser.test.js": 19,
  "pitchcount.en.browser.test.js": 18,
  "pitchcount.es.browser.test.js": 17,
  "baseballdecode-words.browser.test.js": 14,
  "cross-links.browser.test.js": 14,
  "qr.browser.test.js": 10,
  "pitchcount.storage.browser.test.js": 9,
  "tapscore.en.browser.test.js": 9,
  "series-links.browser.test.js": 9,
  "tapscore.es.browser.test.js": 8,
  "baseballdecode-search.browser.test.js": 7,
  "playread.browser.test.js": 50,
  "tapscorebook.browser.test.js": 20,
  "baseballdecode-history.browser.test.js": 6,
  "pitchcount.lang.browser.test.js": 6,
  "tokens.browser.test.js": 6,
  "baseballdecode-diagrams.browser.test.js": 5,
  "tapscore.entry.browser.test.js": 5,
  "pitchcount.rules.browser.test.js": 5,
  "storage-migration.browser.test.js": 5,
  "baseballdecode-counters.browser.test.js": 3,
  "baseballdecode-positioning.browser.test.js": 4,
  "baseballdecode.browser.test.js": 2,
  "tapscore.lang.browser.test.js": 2,
  "tapscore.rules.browser.test.js": 6,
  "baseballdecode-split.browser.test.js": 2,
  "datetime.browser.test.js": 1
};
// ほかのテストが終わってから、これだけで動かす
const ALONE = ["tokens.browser.test.js"];

// 長いものから順に、いちばん短い組へ入れる
export function groupFiles(count) {
  const groups = Array.from({ length: count }, () => ({ seconds: 0, files: [] }));
  for (const [file, seconds] of Object.entries(BROWSER).sort((a, b) => b[1] - a[1])) {
    const g = groups.reduce((x, y) => (y.seconds < x.seconds ? y : x));
    g.files.push(file); g.seconds += seconds;
  }
  return groups.map(g => g.files);
}
// 一覧に書き忘れたテスト・もうないテスト
export function listProblems(names) {
  const listed = [...UNIT, ...Object.keys(BROWSER)];
  return { missing: names.filter(n => !listed.includes(n)), gone: listed.filter(n => !names.includes(n)) };
}

function run(files, timezone) {
  if (!files.length) return;
  const r = spawnSync(process.execPath, ["--test", ...files], { cwd: HERE, env: { ...process.env, TZ: timezone }, stdio: "inherit" });
  if (r.status !== 0) process.exit(r.status || 1);
}

const HERE = fileURLToPath(new URL(".", import.meta.url));

function main() {
  const { missing, gone } = listProblems(fs.readdirSync(HERE).filter(n => n.endsWith(".test.js")));
  if (missing.length || gone.length) {
    console.error(`run-tests.mjs の一覧を直してください。書き忘れ：${missing.join("、") || "なし"}／ファイルがない：${gone.join("、") || "なし"}`);
    process.exit(1);
  }
  const arg = process.argv.slice(2);
  const m = arg.length ? /^--group=([1-9])\/([1-9])$/.exec(arg[0]) : [null, "1", "1"];
  if (!m || arg.length > 1 || +m[1] > +m[2]) { console.error("使い方：npm run test -- --group=1/3"); process.exit(1); }
  const files = groupFiles(+m[2])[+m[1] - 1];
  if (m[1] === "1") for (const tz of TIMEZONES) run(UNIT, tz);
  run(files.filter(f => !ALONE.includes(f)), "Asia/Tokyo");
  for (const f of files.filter(f => ALONE.includes(f))) run([f], "Asia/Tokyo");
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) main();

import { spawnSync } from "node:child_process";

const timezones = ["Asia/Tokyo", "UTC", "America/Los_Angeles"];

for (const timezone of timezones) {
  const result = spawnSync(process.execPath, [
    "--test",
    "datetime.v1.test.js",
    "storage.v1.test.js",
    "share.v1.test.js",
    "qr.v1.test.js",
    "apps.test.js",
    "playread.test.js"
  ], {
    cwd: process.cwd(),
    env: { ...process.env, TZ: timezone },
    stdio: "inherit"
  });
  if (result.status !== 0) process.exit(result.status || 1);
}

const browser = spawnSync(process.execPath, [
  "--test",
  "datetime.browser.test.js",
  "pitchcount.datetime.browser.test.js",
  "pitchcount.i18n.browser.test.js",
  "pitchcount.storage.browser.test.js",
  "pitchcount.rules.browser.test.js",
  "pitchcount.lang.browser.test.js",
  "pitchcount.en.browser.test.js",
  "pitchcount.es.browser.test.js",
  "storage-migration.browser.test.js",
  "tapscore.storage.browser.test.js",
  "tapscore.datetime.browser.test.js",
  "tapscore.i18n.browser.test.js",
  "tapscore.lang.browser.test.js",
  "tapscore.en.browser.test.js",
  "tapscore.entry.browser.test.js",
  "tapscore.es.browser.test.js",
  "share-apps.browser.test.js",
  "ai-consult-share.browser.test.js",
  "share-rest.browser.test.js",
  "series-share.browser.test.js",
  "series-links.browser.test.js",
  "popup.browser.test.js",
  "qr.browser.test.js",
  "baseballdecode.browser.test.js",
  "baseballdecode-words.browser.test.js",
  "baseballdecode-counters.browser.test.js",
  "baseballdecode-search.browser.test.js",
  "baseballdecode-ui.browser.test.js",
  "baseballdecode-split.browser.test.js",
  "baseballdecode-diagrams.browser.test.js",
  "baseballdecode-i18n.browser.test.js",
  "baseballdecode-history.browser.test.js",
  "bd-coachsync.browser.test.js",
  "coachsync.i18n.browser.test.js",
  "cross-links.browser.test.js",
  "playread.browser.test.js"
], {
  cwd: process.cwd(),
  env: { ...process.env, TZ: "Asia/Tokyo" },
  stdio: "inherit"
});

if (browser.status !== 0) process.exit(browser.status || 1);

const tokensBrowser = spawnSync(process.execPath, [
  "--test",
  "tokens.browser.test.js"
], {
  cwd: process.cwd(),
  env: { ...process.env, TZ: "Asia/Tokyo" },
  stdio: "inherit"
});

if (tokensBrowser.status !== 0) process.exit(tokensBrowser.status || 1);

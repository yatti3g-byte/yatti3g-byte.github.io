import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { test } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";

test("CoachSync uses 2026-12-06 in Asia/Tokyo at 00:30", async function () {
  const server = await startServer(path.resolve(process.cwd(), "../.."));
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({
      timezoneId: "Asia/Tokyo",
      viewport: { width: 375, height: 844 }
    });
    const page = await context.newPage();
    await page.clock.install({ time: new Date("2026-12-05T15:30:00Z") });
    await page.goto(`http://127.0.0.1:${server.address().port}/CoachSync/`);
    await page.waitForLoadState("domcontentloaded");
    assert.equal(await page.locator("#practice-date").inputValue(), "2026-12-06");
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
});

test("CoachSync opens and formats times without datetime.v1.js", async function () {
  const root = path.resolve(process.cwd(), "../..");
  const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".svg": "image/svg+xml" };
  const server = http.createServer(async function (req, res) {
    try {
      const urlPath = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
      let file = path.join(root, urlPath);
      const st = await fs.promises.stat(file).catch(() => null);
      if (st && st.isDirectory()) file = path.join(file, "index.html");
      let body = await fs.promises.readFile(file);
      if (urlPath === "/CoachSync/" || urlPath === "/CoachSync/index.html") {
        body = Buffer.from(body.toString("utf8").replace('<script src="/shared/datetime.v1.js"></script>', ""));
      }
      res.writeHead(200, { "content-type": types[path.extname(file)] || "application/octet-stream" });
      res.end(body);
    } catch (e) {
      res.writeHead(404);
      res.end("Not found");
    }
  });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ timezoneId: "Asia/Tokyo", viewport: { width: 375, height: 844 } });
    const page = await context.newPage();
    await page.clock.install({ time: new Date("2026-12-05T15:30:00Z") });
    await page.goto(`http://127.0.0.1:${server.address().port}/CoachSync/`);
    await page.waitForLoadState("domcontentloaded");
    assert.equal(await page.locator("#practice-date").inputValue(), "2026-12-06");
    assert.equal(await page.locator("#start-time").inputValue(), "09:30");
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
});

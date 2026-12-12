import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const PAGES = [
  "/",
  "/TapScore/", "/TapScore/help.html",
  "/PitchCount/", "/PitchCount/help.html",
  "/ShotFind/", "/ShotFind/help.html",
  "/CoachSync/", "/CoachSync/help.html",
  "/form-note/", "/form-note/help.html",
  "/form-note-en/", "/form-note-en/help.html",
  "/form-note-es/", "/form-note-es/help.html",
  "/TapScorebook/"
];
const VIEWPORTS = [375, 1280];
const SCHEMES = ["light", "dark"];
const FIXED_TIME = new Date("2026-12-09T14:00:00Z");

function close(server) {
  return new Promise(resolve => server.close(resolve));
}

function fixedPage(context) {
  return context.newPage().then(async page => {
    await page.clock.install({ time: FIXED_TIME });
    await page.addInitScript(() => {
      let state = 0x12345678;
      Math.random = function () {
        state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
        return state / 0x100000000;
      };
    });
    return page;
  });
}

async function loadPage(context, origin, pathname) {
  const page = await fixedPage(context);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto(origin + pathname, { waitUntil: "load" });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
  return { page, errors };
}

async function comparePixels(page, first, second) {
  return page.evaluate(async ({ first, second }) => {
    async function pixels(base64) {
      const image = new Image();
      image.src = `data:image/png;base64,${base64}`;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const context = canvas.getContext("2d", { willReadFrequently: true });
      context.drawImage(image, 0, 0);
      return { width: canvas.width, height: canvas.height, data: context.getImageData(0, 0, canvas.width, canvas.height).data };
    }

    const a = await pixels(first);
    const b = await pixels(second);
    if (a.width !== b.width || a.height !== b.height) {
      return { widthA: a.width, heightA: a.height, widthB: b.width, heightB: b.height, differentPixels: -1 };
    }
    let differentPixels = 0;
    let firstDifference = null;
    for (let i = 0; i < a.data.length; i += 4) {
      if (a.data[i] !== b.data[i] || a.data[i + 1] !== b.data[i + 1] || a.data[i + 2] !== b.data[i + 2] || a.data[i + 3] !== b.data[i + 3]) {
        differentPixels++;
        if (firstDifference === null) firstDifference = { x: (i / 4) % a.width, y: Math.floor(i / 4 / a.width) };
      }
    }
    return { width: a.width, height: a.height, differentPixels, firstDifference };
  }, { first: first.toString("base64"), second: second.toString("base64") });
}

async function contrastFailures(page) {
  return page.evaluate(() => {
    function rgb(value) {
      const parts = value.match(/[\d.]+/g);
      if (!parts || parts.length < 3) return null;
      return [Number(parts[0]), Number(parts[1]), Number(parts[2]), parts.length > 3 ? Number(parts[3]) : 1];
    }
    function composite(foreground, background) {
      const alpha = foreground[3];
      return [
        foreground[0] * alpha + background[0] * (1 - alpha),
        foreground[1] * alpha + background[1] * (1 - alpha),
        foreground[2] * alpha + background[2] * (1 - alpha),
        1
      ];
    }
    function luminance(color) {
      const channels = color.slice(0, 3).map(value => {
        const channel = value / 255;
        return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
    }

    const failures = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (!node.nodeValue.trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      if (![...range.getClientRects()].some(rect => rect.width > 0 && rect.height > 0)) continue;

      const element = node.parentElement;
      const style = getComputedStyle(element);
      if (style.visibility === "hidden" || style.display === "none") continue;
      const foreground = rgb(style.color);
      if (!foreground) continue;

      const ancestors = [];
      for (let current = element; current; current = current.parentElement) ancestors.push(current);
      let background = [255, 255, 255, 1];
      for (const current of ancestors.reverse()) {
        const color = rgb(getComputedStyle(current).backgroundColor);
        if (color && color[3] > 0) background = composite(color, background);
      }
      const visibleForeground = composite(foreground, background);
      const light = Math.max(luminance(visibleForeground), luminance(background));
      const dark = Math.min(luminance(visibleForeground), luminance(background));
      const ratio = (light + 0.05) / (dark + 0.05);
      if (ratio < 4.5) failures.push({
        text: node.nodeValue.trim().slice(0, 80),
        element: `${element.tagName.toLowerCase()}${element.className && typeof element.className === "string" ? `.${element.className.trim().replace(/\s+/g, ".")}` : ""}`,
        color: style.color,
        backgrounds: ancestors.map(current => `${current.tagName.toLowerCase()}:${getComputedStyle(current).backgroundColor}`),
        ratio: Number(ratio.toFixed(2))
      });
      if (failures.length >= 12) break;
    }
    return failures;
  });
}

test("changes to the shared color tokens are visible as pixel differences", { timeout: 15 * 60 * 1000 }, async function () {
  // Compare this branch's pages with this branch's tokens against the same pages with the base branch's tokens.
  // Page content changes therefore never fail this test; only a change to shared/tokens.v1.css can.
  const baseRef = process.env.GITHUB_REF === "refs/heads/main"
    ? "HEAD^"
    : `origin/${process.env.GITHUB_BASE_REF || "main"}`;
  const baseTokens = execFileSync("git", ["show", `${baseRef}:shared/tokens.v1.css`], { cwd: ROOT, encoding: "utf8" });
  const currentTokens = readFileSync(path.join(ROOT, "shared", "tokens.v1.css"), "utf8");
  if (process.env.DT_TOKENS_BASE_OVERRIDE === undefined && baseTokens === currentTokens) {
    console.log(`Color tokens: shared/tokens.v1.css is unchanged from ${baseRef}; no screenshot comparison needed.`);
    return;
  }
  const otherTokens = process.env.DT_TOKENS_BASE_OVERRIDE !== undefined
    ? readFileSync(process.env.DT_TOKENS_BASE_OVERRIDE, "utf8")
    : baseTokens;
  const server = await startServer(ROOT);
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch();
  let comparisons = 0;
  const differences = [];

  try {
    for (const width of VIEWPORTS) {
      for (const scheme of SCHEMES) {
        const currentContext = await browser.newContext({ colorScheme: scheme, viewport: { width, height: 900 }, serviceWorkers: "block" });
        const baseContext = await browser.newContext({ colorScheme: scheme, viewport: { width, height: 900 }, serviceWorkers: "block" });
        await baseContext.route("**/shared/tokens.v1.css", route => route.fulfill({
          status: 200,
          contentType: "text/css; charset=utf-8",
          body: otherTokens
        }));
        try {
          for (const pathname of PAGES) {
            const current = await loadPage(currentContext, origin, pathname);
            const base = await loadPage(baseContext, origin, pathname);
            assert.deepEqual(current.errors, [], `${pathname} raised a JavaScript error`);
            assert.deepEqual(base.errors, [], `${pathname} raised a JavaScript error with the base tokens`);
            const [baseImage, currentImage] = await Promise.all([
              base.page.screenshot({ fullPage: true, animations: "disabled", caret: "hide" }),
              current.page.screenshot({ fullPage: true, animations: "disabled", caret: "hide" })
            ]);
            const result = await comparePixels(current.page, baseImage, currentImage);
            if (result.differentPixels !== 0) differences.push(`${pathname} ${width}px ${scheme}: ${JSON.stringify(result)}`);
            comparisons++;
            await current.page.close();
            await base.page.close();
          }
        } finally {
          await Promise.all([currentContext.close(), baseContext.close()]);
        }
      }
    }
  } finally {
    await browser.close();
    await close(server);
  }

  assert.equal(comparisons, PAGES.length * VIEWPORTS.length * SCHEMES.length);
  assert.deepEqual(differences, [],
    "shared/tokens.v1.css changed how pages look. If the change is intended, check every listed page (light and dark), then update this test in the same PR.");
  console.log(`Color tokens: ${comparisons} page-condition comparisons against ${baseRef} tokens, differences: 0.`);
});

test("all pages remain error-free and meet text contrast without the shared token stylesheet", { timeout: 10 * 60 * 1000 }, async function () {
  const server = await startServer(ROOT);
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch();
  let comparisons = 0;

  try {
    for (const scheme of SCHEMES) {
      const context = await browser.newContext({
        colorScheme: scheme,
        viewport: { width: 375, height: 900 },
        serviceWorkers: "block"
      });
      await context.route("**/shared/tokens.v1.css", route => route.fulfill({
        status: 200,
        contentType: "text/css",
        body: ""
      }));
      try {
        for (const pathname of PAGES) {
          const { page, errors } = await loadPage(context, origin, pathname);
          assert.deepEqual(errors, [], `${pathname} raised a JavaScript error without tokens (${scheme})`);
          const failures = await contrastFailures(page);
          assert.deepEqual(failures, [], `${pathname} has text below 4.5:1 without tokens (${scheme})`);
          comparisons++;
          await page.close();
        }
      } finally {
        await context.close();
      }
    }
  } finally {
    await browser.close();
    await close(server);
  }

  assert.equal(comparisons, PAGES.length * SCHEMES.length);
  console.log(`Missing-token fallback: ${comparisons} pages, no JavaScript errors, all text contrast >= 4.5:1.`);
});

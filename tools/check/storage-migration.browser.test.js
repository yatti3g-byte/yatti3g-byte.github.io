import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const FORM_NOTES = [
  {
    path: "/form-note/",
    lang: "ja",
    unavailable: "この端末では設定を保存できません。",
    broken: "保存した設定を読めなかったため、初めの状態で表示しています。"
  },
  {
    path: "/form-note-en/",
    lang: "en",
    unavailable: "Settings cannot be saved on this device.",
    broken: "The saved settings could not be read, so the default settings are shown."
  },
  {
    path: "/form-note-es/",
    lang: "es",
    unavailable: "No se puede guardar la configuración en este dispositivo.",
    broken: "No se pudo leer la configuración guardada, así que se muestra la configuración inicial."
  }
];
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j7XcAAAAASUVORK5CYII=",
  "base64"
);

async function openPage(browser, origin, pathname, options) {
  const config = options || {};
  const context = await browser.newContext({
    viewport: { width: 375, height: 812 },
    serviceWorkers: "block"
  });
  await context.addInitScript(({ seed, failPrefix, failRemovePrefix, stubHuman }) => {
    for (const [key, value] of Object.entries(seed || {})) localStorage.setItem(key, value);
    if (failPrefix) {
      const setItem = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key, value) {
        if (String(key).startsWith(failPrefix)) throw new DOMException("Quota exceeded", "QuotaExceededError");
        return setItem.call(this, key, value);
      };
    }
    if (failRemovePrefix) {
      const removeItem = Storage.prototype.removeItem;
      Storage.prototype.removeItem = function (key) {
        if (String(key).startsWith(failRemovePrefix)) throw new DOMException("Removal failed", "InvalidStateError");
        return removeItem.call(this, key);
      };
    }
    if (stubHuman) {
      window.Human = class {
        async load() {}
        async detect() {
          return { face: [{ embedding: [0.1, 0.2, 0.3], box: [0, 0, 1, 1] }] };
        }
      };
    }
  }, {
    seed: config.seed || {},
    failPrefix: config.failPrefix || null,
    failRemovePrefix: config.failRemovePrefix || null,
    stubHuman: !!config.stubHuman
  });
  if (config.missingStorage) {
    await context.route("**/shared/storage.v1.js", route => route.fulfill({
      status: 404,
      contentType: "text/plain",
      body: "Not found"
    }));
  }
  if (config.stubHuman) {
    await context.route("https://cdn.jsdelivr.net/**", route => route.abort());
  }
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto(origin + pathname, { waitUntil: "load" });
  return { context, page, errors };
}

async function closePage(opened) {
  await opened.context.close();
}

test("ShotFind and FormNote use shared storage without losing existing settings", { timeout: 5 * 60 * 1000 }, async function () {
  const server = await startServer(ROOT);
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch();
  let scenarios = 0;

  try {
    for (const form of FORM_NOTES) {
      const prefix = `formnote-${form.lang}-`;
      const saved = await openPage(browser, origin, form.path, {
        seed: {
          [prefix + "aikind"]: "pitch",
          [prefix + "aictx"]: "U12 right-handed pitcher",
          [prefix + "aipair"]: "AM",
          [prefix + "tut"]: "1"
        }
      });
      try {
        assert.deepEqual(saved.errors, [], `${form.path} raised a JavaScript error while reading settings`);
        assert.equal(await saved.page.locator("#aikind").inputValue(), "pitch");
        assert.equal(await saved.page.locator("#aictx").inputValue(), "U12 right-handed pitcher");
        assert.equal(await saved.page.locator("#aipair").inputValue(), "AM");
        assert.equal(await saved.page.locator("#tutbn").isHidden(), true);
        assert.equal(await saved.page.evaluate(key => localStorage.getItem(key), prefix + "aikind"), "pitch");
        scenarios++;
      } finally {
        await closePage(saved);
      }

      const failedSave = await openPage(browser, origin, form.path, { failPrefix: prefix });
      try {
        await failedSave.page.evaluate(() => {
          document.getElementById("snapbox").hidden = false;
          document.getElementById("aipanel").hidden = false;
        });
        await failedSave.page.locator("#aikind").selectOption("pitch");
        assert.equal(await failedSave.page.locator("#storageNotice").innerText(), await failedSave.page.evaluate(
          lang => window.DTStorage.message("saveFailed", lang),
          form.lang
        ));
        assert.equal(await failedSave.page.evaluate(key => localStorage.getItem(key), prefix + "aikind"), null);
        assert.equal(await failedSave.page.locator("#aikind").inputValue(), "pitch");
        assert.deepEqual(failedSave.errors, [], `${form.path} raised an error when saving failed`);
        scenarios++;
      } finally {
        await closePage(failedSave);
      }

      const broken = await openPage(browser, origin, form.path, {
        seed: { [prefix + "aikind"]: "unknown-setting" }
      });
      try {
        assert.equal(await broken.page.locator("#storageNotice").innerText(), form.broken);
        assert.equal(await broken.page.evaluate(key => localStorage.getItem(key), prefix + "aikind"), "unknown-setting");
        assert.deepEqual(broken.errors, [], `${form.path} raised an error when reading broken settings`);
        scenarios++;
      } finally {
        await closePage(broken);
      }

      const noModule = await openPage(browser, origin, form.path, { missingStorage: true });
      try {
        assert.deepEqual(noModule.errors, [], `${form.path} raised an error without shared storage`);
        assert.equal(await noModule.page.locator("#storageNotice").innerText(), form.unavailable);
        await noModule.page.evaluate(() => {
          document.getElementById("snapbox").hidden = false;
          document.getElementById("aipanel").hidden = false;
        });
        await noModule.page.locator("#aikind").selectOption("pitch");
        assert.equal(await noModule.page.locator("#aikind").inputValue(), "pitch");
        assert.equal(await noModule.page.locator("#storageNotice").innerText(), form.unavailable);
        scenarios++;
      } finally {
        await closePage(noModule);
      }
    }

    const refKey = "shotfind-refs";
    const thumb = `data:image/png;base64,${PNG.toString("base64")}`;
    const savedRefs = await openPage(browser, origin, "/ShotFind/", {
      seed: {
        [refKey]: JSON.stringify([{ emb: [0.1, 0.2, 0.3], thumb }]),
        "shotfind-tour": "1"
      },
      stubHuman: true
    });
    try {
      assert.deepEqual(savedRefs.errors, [], "ShotFind raised a JavaScript error while reading saved faces");
      assert.equal(await savedRefs.page.locator("#refs .ref").count(), 1);
      assert.match(await savedRefs.page.locator("#refs").innerText(), /保存済み/);
      assert.equal(await savedRefs.page.locator("#welcome").isHidden(), true);
      assert.equal(await savedRefs.page.evaluate(key => localStorage.getItem(key), refKey),
        JSON.stringify([{ emb: [0.1, 0.2, 0.3], thumb }]));
      scenarios++;
    } finally {
      await closePage(savedRefs);
    }

    const brokenRefs = await openPage(browser, origin, "/ShotFind/", {
      seed: { [refKey]: "{broken-json" },
      stubHuman: true
    });
    try {
      assert.equal(await brokenRefs.page.locator("#storageNotice").innerText(),
        "保存した顔の登録を読めませんでした。もう一度登録してください。");
      assert.equal(await brokenRefs.page.evaluate(key => localStorage.getItem(key), refKey), "{broken-json");
      assert.equal(await brokenRefs.page.locator("#refs .ref").count(), 0);
      assert.deepEqual(brokenRefs.errors, [], "ShotFind raised an error when saved face data was broken");
      scenarios++;
    } finally {
      await closePage(brokenRefs);
    }

    const failedFaceRemoval = await openPage(browser, origin, "/ShotFind/", {
      seed: {
        [refKey]: JSON.stringify([{ emb: [0.1, 0.2, 0.3], thumb }]),
        "shotfind-tour": "1"
      },
      failRemovePrefix: "shotfind-",
      stubHuman: true
    });
    try {
      await failedFaceRemoval.page.locator("#forgetRefs").click();
      assert.equal(await failedFaceRemoval.page.locator("#status").innerText(),
        "保存した顔の特徴を消せませんでした。ブラウザの閲覧データ（サイトデータ）を消すと削除できます。");
      assert.equal(await failedFaceRemoval.page.locator("#keepRefs").isChecked(), true);
      assert.equal(await failedFaceRemoval.page.locator("#forgetRefs").isHidden(), false);
      assert.equal(await failedFaceRemoval.page.locator("#refs .ref").count(), 1);
      assert.equal(await failedFaceRemoval.page.evaluate(key => localStorage.getItem(key), refKey),
        JSON.stringify([{ emb: [0.1, 0.2, 0.3], thumb }]));
      assert.deepEqual(failedFaceRemoval.errors, [], "ShotFind raised an error when face removal failed");
      scenarios++;
    } finally {
      await closePage(failedFaceRemoval);
    }

    const failedFaceSave = await openPage(browser, origin, "/ShotFind/", {
      failPrefix: "shotfind-",
      stubHuman: true
    });
    try {
      await failedFaceSave.page.locator("#keepRefs").evaluate(element => { element.checked = true; });
      await failedFaceSave.page.locator("#refInput").setInputFiles({
        name: "child.png",
        mimeType: "image/png",
        buffer: PNG
      });
      await failedFaceSave.page.waitForFunction(() =>
        document.getElementById("status").textContent.includes("保存できませんでした")
      );
      assert.equal(await failedFaceSave.page.locator("#refs .ref").count(), 1);
      assert.doesNotMatch(await failedFaceSave.page.locator("#refs").innerText(), /保存済み/);
      assert.equal(await failedFaceSave.page.locator("#forgetRefs").isHidden(), true);
      assert.equal(await failedFaceSave.page.evaluate(key => localStorage.getItem(key), refKey), null);
      assert.deepEqual(failedFaceSave.errors, [], "ShotFind raised an error when face storage failed");
      scenarios++;
    } finally {
      await closePage(failedFaceSave);
    }

    const shotfindNoModule = await openPage(browser, origin, "/ShotFind/", {
      missingStorage: true,
      stubHuman: true
    });
    try {
      assert.deepEqual(shotfindNoModule.errors, [], "ShotFind raised an error without shared storage");
      assert.equal(await shotfindNoModule.page.locator("#storageNotice").innerText(),
        "この端末では設定を保存できません。");
      await shotfindNoModule.page.locator("#poolInput").setInputFiles({
        name: "game.jpg",
        mimeType: "image/jpeg",
        buffer: Buffer.from("photo")
      });
      assert.equal(await shotfindNoModule.page.locator("#poolCount").innerText(), "1枚を選びました");
      assert.equal(await shotfindNoModule.page.locator("#storageNotice").innerText(),
        "この端末では設定を保存できません。");
      scenarios++;
    } finally {
      await closePage(shotfindNoModule);
    }
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }

  assert.equal(scenarios, FORM_NOTES.length * 4 + 5);
  console.log(`Storage migration browser scenarios: ${scenarios}, no data loss or unexpected page errors.`);
});

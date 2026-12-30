// 検査を分けて動かすしくみのテスト（run-tests.mjs・docs-only.mjs）
import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";
import { docsOnly } from "./docs-only.mjs";
import { groupFiles, listProblems } from "./run-tests.mjs";

const names = fs.readdirSync(new URL(".", import.meta.url)).filter(n => n.endsWith(".test.js"));

test("どのテストも一覧にあり、分けても抜け・重なりがない", () => {
  assert.deepEqual(listProblems(names), { missing: [], gone: [] });
  const all = groupFiles(1)[0].slice().sort();
  assert.deepEqual(all, names.filter(n => n.endsWith(".browser.test.js")).sort());
  for (const n of [2, 3, 4]) assert.deepEqual(groupFiles(n).flat().sort(), all, `${n}組`);
});

test("書き忘れたテストを見つける", () => {
  assert.deepEqual(listProblems([...names, "new.browser.test.js"]).missing, ["new.browser.test.js"]);
});

test("GitHub Actions が、すべての組を動かす", () => {
  const yml = fs.readFileSync(new URL("../../.github/workflows/check.yml", import.meta.url), "utf8");
  const groups = /group: \[([\d, ]+)\]/.exec(yml)[1].split(",").map(Number);
  const total = +/--group=\$\{\{ matrix\.group \}\}\/(\d)/.exec(yml)[1];
  assert.deepEqual(groups, Array.from({ length: total }, (_, i) => i + 1));
});

test("文書だけのときだけ、軽い確認にする", () => {
  assert.equal(docsOnly(["BRAND.md", "tools/check/README.md", ".github/ISSUE_TEMPLATE/brief.yml", ".claude/rules/dugouttools.md"]), true);
  for (const f of ["index.html", "apps.json", "shared/series.js", ".github/workflows/check.yml", "tools/check/allow.json", "PlayRead/app.js", "a.md.js"]) {
    assert.equal(docsOnly(["BRAND.md", f]), false, f);
  }
  assert.equal(docsOnly([]), false, "変えたファイルがわからないときは、すべて動かす");
});

// 文書だけの変更か（ブラウザの確認をはぶいてよいか）を決める。使うのは .github/workflows/check.yml だけ。
//   git diff --name-only --no-renames A...B | node docs-only.mjs   → docs=true か docs=false を出す
// 迷うもの（変えたファイルが1つもない、知らない種類のファイル）は false（すべて動かす）にする。
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const DOCS = [/\.md$/, /^\.github\/ISSUE_TEMPLATE\/[^/]+\.yml$/];
export const docsOnly = files => files.length > 0 && files.every(f => DOCS.some(re => re.test(f)));

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const files = fs.readFileSync(0, "utf8").split("\n").map(s => s.trim()).filter(Boolean);
  console.log(`docs=${docsOnly(files)}`);
}

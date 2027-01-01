// main の版と画面を比べるテスト用。フッターの更新日は、アプリを変えるたびに変わるので、それだけを外して比べる
export function dropUpdated(value) {
  if (Array.isArray(value)) return value.map(dropUpdated);
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, dropUpdated(v)]));
  if (typeof value !== "string") return value;
  return value
    .replace(/<p class="dt-updated">[^<]*<time datetime="[\d-]{10}">[\d-]{10}<\/time><\/p>/g, "")   // HTML（前の形）
    .replace(/<span class="dt-updated">[^<]*<time datetime="[\d-]{10}">[\d-]{10}<\/time><\/span> · /g, "")   // HTML（1行目に入れた形）
    .replace(/ data-updated="[\d-]{10}"/g, "")
    .replace(/^(?:更新日|Updated|Actualizado) \d{4}-\d{2}-\d{2}\n+/gm, "")
    .replace(/(?:更新日|Updated|Actualizado) \d{4}-\d{2}-\d{2} · /g, "");                          // 画面の文字
}

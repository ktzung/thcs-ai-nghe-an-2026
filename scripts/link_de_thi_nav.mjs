#!/usr/bin/env node
// Them lien ket "De thi cuoi khoa" vao thanh dieu huong chung cua toan site.
// Chay: node scripts/link_de_thi_nav.mjs
import { readdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join, relative } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DOCS = join(ROOT, "docs");
const BASE = "https://ktzung.github.io/thcs-ai-nghe-an-2026";

async function walk(dir, out = []) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) await walk(p, out);
    else if (e.name.endsWith(".html")) out.push(p);
  }
  return out;
}

const files = await walk(DOCS);
let added = 0, skipped = 0, changed = [];

for (const f of files) {
  const src = await readFile(f, "utf8");
  if (!src.includes('id="app-nav"')) { skipped++; continue; }
  if (src.includes('href="de-thi/"') || src.includes('href="../de-thi/"') || src.includes('href="../../de-thi/"')) { skipped++; continue; }
  const anchor = src.match(/<a class="app-download"/);
  if (!anchor) { skipped++; continue; }
  const prefix = (src.match(/<a href="((?:\.\.\/)*)khoa-hoc\.html"/) || [, ""])[1];
  const link = `<a href="${prefix}de-thi/" data-online="${BASE}/de-thi/">Đề thi cuối khoá</a>`;
  const at = anchor.index;
  const next = src.slice(0, at) + link + src.slice(at);
  await writeFile(f, next);
  added++;
  changed.push(relative(DOCS, f));
}

console.log(`Da them lien de-thi: ${added} trang · bo qua: ${skipped}`);
for (const c of changed) console.log("  " + c);

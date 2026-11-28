// Sinh 300 tệp prompts/{ID}-{bien the}.txt bang cach chay dung prompt-engine.js cua trang
// (node:vm, khong DOM) de kiem byte TXT trung het voi noi dung studio h thi trong trinh duyet.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const base = join(root, 'docs/mon-hoc/ngu-van/sang-tao');
const ctx = createContext({ window: {} });
for (const f of ['data/catalog.js', 'data/prompts.js', 'data/showcases.js', 'assets/prompt-engine.js']) {
  runInContext(readFileSync(join(base, f), 'utf8'), ctx, { filename: f });
}
const { NV_CATALOG: catalog, NV_PROMPTS: prompts, NV_SHOWCASES: showcases, LitPrompt: P } = ctx.window;
if (!catalog || !P) throw new Error('Thiếu NV_CATALOG hoặc LitPrompt — chạy build_literature_lab.py trước.');

const out = join(base, 'prompts');
mkdirSync(out, { recursive: true });
const kinds = [
  ['co-ban', (r) => P.generate(r, P.defaults(r), 'basic', true)],
  ['nang-cao', (r) => P.generate(r, P.defaults(r), 'advanced', true)],
  ['mau-da-dien', (r) => P.generate(r, P.defaults(r), 'basic', false)],
  ['kiem-tra', (r) => P.audit(r)],
  ['cai-tien', (r) => P.improve(r)],
];

let count = 0;
const sizes = [];
for (const row of catalog) {
  const r = { ...row, ...prompts[row.id], showcase: showcases[row.id] };
  for (const [suffix, fn] of kinds) {
    const text = String(fn(r));
    if (!text.trim() || /\b(TODO|TBD|Lorem ipsum|placeholder)\b/i.test(text)) throw new Error(`${r.id}-${suffix}: nội dung chưa hoàn chỉnh`);
    if (/\{\{\s*\}\}/.test(text)) throw new Error(`${r.id}-${suffix}: biến rỗng`);
    writeFileSync(join(out, `${r.id}-${suffix}.txt`), text + '\n', { mode: 0o644 });
    sizes.push(text.length);
    count++;
  }
}
sizes.sort((a, b) => a - b);
console.log(`prompts/*.txt = ${count} tệp · ngắn nhất ${sizes[0]} · trung vị ${sizes[sizes.length >> 1]} · dài nhất ${sizes.at(-1)} ký tự`);

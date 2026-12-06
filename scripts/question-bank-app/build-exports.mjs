#!/usr/bin/env node
/** Bundle local export engines. No CDN, service, AI call, or runtime package installation. */
// Additional pinned build dependencies, when absent from the bundled runtime:
// npm install --prefix .build/question-bank-export --ignore-scripts @pdf-lib/fontkit@1.1.1 fflate@0.8.2
// CODEX_EXPORT_NODE_MODULES / EXPORT_NODE_PATH / EXPORT_ESBUILD can override machine-specific dependency locations.
import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const runtime = process.env.CODEX_EXPORT_NODE_MODULES || '/Users/ktdung/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules';
const local = path.join(root, '.build/question-bank-export/node_modules');
const extra = (process.env.EXPORT_NODE_PATH || '').split(path.delimiter).filter(Boolean);
const moduleRoots = [local, path.join(root, 'node_modules'), ...extra, runtime];
const require = createRequire(import.meta.url);
const packages = new Map();
async function exists(file) { try { await fs.access(file); return true; } catch { return false; } }
async function locate(name, from = []) {
  for (const base of [...from, ...moduleRoots]) {
    const directory = path.join(base, name), file = path.join(directory, 'package.json');
    if (await exists(file)) return { directory, data: JSON.parse(await fs.readFile(file, 'utf8')) };
  }
  throw new Error('Thiếu thư viện ' + name + '. Cài vào .build/question-bank-export hoặc đặt EXPORT_NODE_PATH.');
}
const docx = await locate('docx'), pdfLib = await locate('pdf-lib'), fontkit = await locate('@pdf-lib/fontkit'), fflate = await locate('fflate');
const esbuildCandidates = [
  process.env.EXPORT_ESBUILD,
  path.join(root, '../../native-course-200/.sites-checkout/node_modules/esbuild/lib/main.js'),
  ...moduleRoots.map(base => path.join(base, 'esbuild/lib/main.js')),
].filter(Boolean);
let esbuild;
for (const candidate of esbuildCandidates) {
  if (await exists(candidate)) { esbuild = require(candidate); break; }
}
if (!esbuild) throw new Error('Thiếu esbuild. Đặt EXPORT_ESBUILD thành đường dẫn esbuild/lib/main.js.');
const out = path.join(root, 'docs/ngan-hang-cau-hoi');
await fs.mkdir(path.join(out, 'vendor-licenses'), { recursive: true });
const result = await esbuild.build({
  absWorkingDir: root, entryPoints: ['scripts/question-bank-app/export-entry.js'], outfile: path.join(out, 'export-lib.js'),
  bundle: true, format: 'esm', platform: 'browser', target: ['es2022'], minify: true, treeShaking: true,
  legalComments: 'eof', charset: 'utf8', metafile: true,
  alias: {
    docx: path.join(docx.directory, 'dist/index.mjs'),
    'pdf-lib': path.join(pdfLib.directory, 'es/index.js'),
    '@pdf-lib/fontkit': path.join(fontkit.directory, 'dist/fontkit.es.js'),
    fflate: path.join(fflate.directory, 'esm/browser.js'),
  },
});
if (result.warnings.length) throw new Error('Bản xuất phải build không cảnh báo.');

// Include licenses of the published distributions plus their declared runtime dependency closure.
// docx's distribution already bundles several of these; copying them explicitly keeps their notices reviewable.
async function collect(pkg) {
  const identity = pkg.data.name + '@' + pkg.data.version;
  if (packages.has(identity)) return;
  packages.set(identity, pkg);
  for (const name of Object.keys(pkg.data.dependencies || {})) {
    if (name.startsWith('@types/')) continue;
    await collect(await locate(name, [path.join(pkg.directory, 'node_modules'), path.dirname(pkg.directory)]));
  }
}
for (const pkg of [docx, pdfLib, fontkit, fflate]) await collect(pkg);
const notices = [], missing = [];
for (const [identity, pkg] of [...packages].sort(([a], [b]) => a.localeCompare(b))) {
  const licenseFiles = (await fs.readdir(pkg.directory)).filter(name => /^(license|licence|copying|notice)(?:\.|$)/i.test(name));
  const copied = [];
  for (const name of licenseFiles) {
    if (!(await fs.stat(path.join(pkg.directory, name))).isFile()) continue;
    const dest = identity.replace(/[^a-z0-9@._-]/gi, '_') + '-' + name.replace(/[^a-z0-9._-]/gi, '_') + '.txt';
    await fs.copyFile(path.join(pkg.directory, name), path.join(out, 'vendor-licenses', dest)); copied.push(dest);
  }
  if (!copied.length && pkg.data.name === '@pdf-lib/fontkit' && await exists(path.join(out, 'vendor-licenses/pdf-lib-fontkit-LICENSE.txt'))) copied.push('pdf-lib-fontkit-LICENSE.txt');
  if (!copied.length) {
    for (const name of ['README.md', 'README.markdown', 'readme.md']) {
      const source = path.join(pkg.directory, name);
      if (!await exists(source)) continue;
      const readme = await fs.readFile(source, 'utf8'), match = /^#{1,6}\s+licen[cs]e\s*$/im.exec(readme);
      if (match) {
        const dest = identity.replace(/[^a-z0-9@._-]/gi, '_') + '-README-LICENSE.txt';
        await fs.writeFile(path.join(out, 'vendor-licenses', dest), readme.slice(match.index)); copied.push(dest); break;
      }
    }
  }
  if (!copied.length) missing.push(identity);
  notices.push({ name: pkg.data.name, version: pkg.data.version, license: pkg.data.license, notices: copied });
}
await fs.copyFile(path.join(root, 'docs/assets/fonts/OFL.txt'), path.join(out, 'vendor-licenses/BeVietnamPro-OFL.txt'));
const manifest = { format: 'ESM', runtimeNetworkRequests: false,
  exports: ['exportPdf(paper, kind, fonts): Promise<Uint8Array>', 'exportDocx(paper, kind): Promise<Uint8Array>', 'exportZip(entries): Uint8Array'],
  font: { pdf: 'Be Vietnam Pro, embedded subset, SIL OFL 1.1', docx: 'Times New Roman, native editable text; no embedded proprietary font' },
  packages: notices, missingLicenseFiles: missing };
await fs.writeFile(path.join(out, 'vendor-licenses/manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
if (missing.length) throw new Error('Cần bổ sung giấy phép: ' + missing.join(', '));
const bundle = await fs.readFile(path.join(out, 'export-lib.js'), 'utf8');
if (/\bimport\s*(?:\(|["'{*])/.test(bundle)) throw new Error('Bundle còn import động hoặc phụ thuộc runtime bên ngoài.');
// The final artifact must import as ESM in Node as well as browsers; data URL avoids package.json type differences.
const api = await import('data:text/javascript;base64,' + Buffer.from(bundle).toString('base64'));
for (const name of ['exportPdf', 'exportDocx', 'exportZip']) if (typeof api[name] !== 'function') throw new Error('Thiếu API ' + name);
console.log(JSON.stringify({ output: path.relative(root, path.join(out, 'export-lib.js')), bytes: Buffer.byteLength(bundle),
  libraries: notices.length, exports: Object.keys(api), licenseFiles: notices.reduce((n, row) => n + row.notices.length, 1) }));

#!/usr/bin/env node
// Sinh muc "De kiem tra thuc hanh cuoi khoa" cho 13 mon vao docs/de-thi/.
// Chay:  node scripts/build_de_thi.mjs       (tu thu muc goc cua du an)
import { readdir, readFile, mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DATA = join(ROOT, "scripts", "de-thi");
const OUT = join(ROOT, "docs", "de-thi");
const BASE = "https://ktzung.github.io/thcs-ai-nghe-an-2026";

const ORDER = ["toan", "ngu-van", "tieng-anh", "khoa-hoc-tu-nhien", "lich-su", "dia-li",
  "tin-hoc", "cong-nghe", "giao-duc-cong-dan", "am-nhac", "mi-thuat",
  "giao-duc-the-chat", "hoat-dong-trai-nghiem"];

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function shell() {
  const h = readFile(join(ROOT, "docs", "mon-hoc", "index.html"), "utf8");
  return h.then((src) => {
    const header = src.match(/<header class="app-header">[\s\S]*?<\/header>/);
    const footer = src.match(/<footer class="app-footer">[\s\S]*?<\/footer>/);
    if (!header || !footer) throw new Error("Khong tim thay header/footer trong docs/mon-hoc/index.html");
    let hd = header[0]
      .replace(/<a href="\.\.\/mon-hoc\/" aria-current="page"/, '<a href="../mon-hoc/"')
      .replace(/<a href="\.\.\/de-thi\/"/, '<a href="../de-thi/" aria-current="page"');
    return { header: hd, footer: footer[0] };
  });
}

const CHUNG_YEU_CAU = [
  ["Ngữ liệu phải đúng", "Dữ kiện, số liệu, tên riêng, mốc thời gian và mọi trích dẫn phải khớp sách giáo khoa hoặc nguồn đáng tin cậy mà thầy/cô tự đối chiếu. Agent tạo rất nhanh những chi tiết sai nhưng trông rất hợp lý."],
  ["Không dùng dữ liệu thật của học sinh", "Không đưa vào công cụ: họ tên, ngày sinh, email, ảnh, bài làm, điểm, danh sách lớp. Nếu sản phẩm cần ví dụ, tự tạo tên giả theo mẫu HS-01, HS-02."],
  ["Không nộp nguyên văn bản máy viết", "Phải thấy dấu vết hiệu đính: nội dung sai đã sửa, ý thừa đã cắt, dữ liệu đã thay bằng đúng bản trong sách."],
  ["Sản phẩm dùng được ngay", "Không phải bản mô tả ý tưởng. Một tệp README kể lể \"tôi định làm gì\" không thay thế được sản phẩm."],
  ["Tiếng Việt có dấu, in được", "Cỡ chữ in được trên A4, không phụ thuộc mạng khi đã chép về máy."],
];

const HO_SO = `Ho_Ten_Nhom<A>_<Ten_Bai_Day>.zip
├── 00-thong-tin.md   Lớp, bộ sách, bài dạy, công cụ và chế độ đã chọn
├── 10-cau-lenh.md    Nguyên văn mọi câu lệnh đã gửi agent
├── 20-san-pham/      Sản phẩm chính, mở và dùng được ngay
└── 30-kiem-tra.md    Kết quả tự kiểm tra và chỗ đã sửa tay`;

const KIEM_CHUNG = [
  "Tôi đã chọn đúng một nhóm và sản phẩm đủ thành phần của nhóm đó.",
  "Tôi mở hoặc in sản phẩm ra và tự dùng thử như sẽ dùng trong giờ lên lớp.",
  "Không có họ tên, ngày sinh, ảnh, điểm hay bài làm thật của học sinh nào trong tệp nộp.",
  "Ảnh chụp phiên làm việc đã làm mờ email và avatar.",
  "Tôi liệt kê được ít nhất 3 chỗ đã sửa tay và lý do sửa.",
];

const RUBRIC = (ten) => [
  ["1. Sản phẩm dùng được ngay", "30", "Mở, in hoặc chạy được không phải chỉnh; đủ thành phần của nhóm đã chọn."],
  [`2. Bám sát chương trình ${ten}`, "25", "Đúng bài, đúng lớp, đúng bộ sách; dữ liệu và trích dẫn không có chi tiết bịa."],
  ["3. Hiệu đính và kiểm chứng", "20", "Tệp 30-kiem-tra.md nêu được ít nhất 3 chỗ đã sửa và lý do."],
  ["4. Hồ sơ câu lệnh", "15", "Tệp 10-cau-lenh.md có câu lệnh rõ, kèm ràng buộc và ảnh chụp minh chứng."],
  ["5. Trình bày và cấu trúc tệp", "10", "Đúng mục 2; tiếng Việt không lỗi phông, không dấu chấm hỏi thay dấu."],
];

function page(d, sh, version) {
  const url = `${BASE}/de-thi/`;
  const nhomRows = d.nhom.map((n) => `<tr><th scope="row">${n.ma}</th><td><b>${esc(n.ten)}.</b> ${esc(n.moTa)}</td><td>${esc(n.phuHop)}</td></tr>`).join("");
  const prompts = d.nhom.map((n) => `
    <article class="prompt-card">
      <h3>Nhóm ${n.ma} — ${esc(n.ten)}</h3>
      <pre class="prompt-text" id="prompt-${n.ma.toLowerCase()}" tabindex="0">${esc(n.prompt)}</pre>
      <p class="prompt-actions">
        <button type="button" class="btn primary" data-copy="prompt-${n.ma.toLowerCase()}">Sao chép prompt</button>
        <button type="button" class="btn ghost" data-download="prompt-${n.ma.toLowerCase()}" data-name="${d.slug}-nhom-${n.ma.toLowerCase()}.txt">Tải .txt</button>
        <span class="copy-status" role="status" aria-live="polite"></span>
      </p>
    </article>`).join("");
  const switcher = ORDER.map((s) => `<option value="${s}.html"${s === d.slug ? " selected" : ""}>${esc((MON_NAMES[s] || s))}</option>`).join("");

  return `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Đề thực hành cuối khoá · ${esc(d.ten)} · Sư phạm số THCS</title>
<meta name="description" content="Đề kiểm tra thực hành cuối khoá môn ${d.ten}: chọn một nhóm sản phẩm, làm ở nhà, nộp kèm hồ sơ câu lệnh. Prompt mẫu sao chép được.">
<meta name="theme-color" content="#153553"><meta property="og:title" content="Đề thực hành cuối khoá · ${esc(d.ten)}">
<meta property="og:image" content="${BASE}/assets/social-cover.jpg"><link rel="icon" href="../assets/favicon.svg">
<link rel="stylesheet" href="../assets/style.css"><link rel="stylesheet" href="../assets/ui.css?v=${version}">
<link rel="stylesheet" href="de-thi.css?v=${version}">
<script defer src="../assets/ui.js?v=${version}"></script><script defer src="de-thi.js?v=${version}"></script>
<link rel="canonical" href="${url}${d.slug}.html"></head>
<body data-ui-version="3">
<a class="skip" href="#main">Đến nội dung chính</a>
${sh.header}
<main id="main" class="wrap de-thi">
<nav class="crumbs" aria-label="Vị trí trang"><a href="../index.html">Trang chủ</a> › <a href="index.html">Đề thi cuối khoá</a> › <b>${esc(d.ten)}</b></nav>
<header class="exam-head">
  <div>
    <p class="eyebrow">ĐỀ KIỂM TRA THỰC HÀNH CUỐI KHOÁ</p>
    <h1>${esc(d.ten)}</h1>
    <p class="exam-sub">${esc(d.moTaNgan)}</p>
  </div>
  <div class="exam-tools">
    <label class="mon-switch" for="mon-switch">Chuyển môn
      <select id="mon-switch">${switcher}</select>
    </label>
    <button type="button" class="btn ghost" data-print>In / lưu PDF</button>
  </div>
</header>

<table class="exam-meta"><tbody>
<tr><th scope="row">Môn</th><td>${esc(d.ten)} — THCS</td></tr>
<tr><th scope="row">Hình thức</th><td>Cá nhân, làm ở nhà</td></tr>
<tr><th scope="row">Sản phẩm</th><td>01 học liệu dùng được ngay cho giờ dạy</td></tr>
<tr><th scope="row">Công cụ</th><td>Qoder, Google Antigravity hoặc ChatGPT cho máy tính để bàn</td></tr>
</tbody></table>

<div class="note"><b>Được phép và khuyến khích dùng AI.</b> Đề này không kiểm tra trí nhớ. Nó kiểm tra một việc: thầy/cô có giao được cho agent tạo ra <b>một sản phẩm dùng được thật</b> cho giờ ${esc(d.ten)} của mình hay không. Điều kiện bắt buộc là khai báo đúng câu lệnh đã dùng và chứng minh đã tự kiểm tra kết quả.</div>

<section id="de-bai"><h2>1. Đề bài</h2>
<p>Chọn <b>một bài dạy hoặc một chủ đề</b> trong sách ${esc(d.ten)} mà thầy/cô đang dạy hoặc sẽ dạy (ghi rõ bộ sách: Kết nối tri thức, Cánh diều hay Chân trời sáng tạo; lớp; tên bài). Giao việc cho <b>một</b> công cụ đã học để tạo <b>một</b> sản phẩm theo một trong ba nhóm dưới đây.</p>
<p class="goi-y"><b>Gợi ý bài dạy:</b></p>
<ul>${d.goiY.map((g) => `<li>${esc(g)}</li>`).join("")}</ul>
<div class="scroll-x"><table class="nhom"><thead><tr><th>Nhóm</th><th>Sản phẩm phải nộp</th><th>Phù hợp với</th></tr></thead><tbody>${nhomRows}</tbody></table></div>
<p>Chọn một nhóm, làm một sản phẩm. <mark>Nhóm A là mặc định</mark> cho người chưa từng dùng agent; nhóm B và C cho người muốn thử sức cao hơn. Không làm nhiều sản phẩm — chấm sâu hơn chấm nhiều.</p></section>

<section id="ho-so"><h2>2. Hồ sơ nộp</h2>
<p>Nén tất cả thành một tệp <code>.zip</code>, tên viết không dấu theo mẫu <code>Nguyen_Thi_Hoa_NhomB_Ten_Bai_Day.zip</code>, gửi cho giảng viên phụ trách lớp. Bên trong có đúng bốn mục.</p>
<pre class="tree">${esc(HO_SO)}</pre>
<p><b>10-cau-lenh.md</b> — với mỗi câu lệnh, ghi rõ đã đổi gì so với mẫu ở mục 5 và vì sao đổi. Kèm 1–2 ảnh chụp phiên làm việc, đã làm mờ email và avatar.</p>
<p><b>20-san-pham/</b> — nhóm B phải mở được bằng nháy đúp và không gọi mạng. Nhóm A và C phải có tệp <code>.md</code> kèm bản <code>.docx</code> hoặc <code>.pdf</code> in ra khổ A4.</p>
<p><b>30-kiem-tra.md</b> — trả lời đủ bảng kiểm ở mục 6 và liệt kê <mark>ít nhất 3 chỗ đã sửa tay</mark> kèm lý do.</p></section>

<section id="yeu-cau"><h2>3. Yêu cầu bắt buộc</h2>
<div class="note warn"><b>Sai một trong các điều sau thì bài chưa đạt,</b> không phụ thuộc chất lượng phần còn lại.</div>
<ol class="yeu-cau-list">${CHUNG_YEU_CAU.map(([t, m]) => `<li><b>${esc(t)}.</b> ${esc(m)}</li>`).join("")}</ol>
<h3>Riêng môn ${esc(d.ten)}</h3>
<ul class="dacthu">${d.dacThu.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></section>

<section id="thang-cham"><h2>4. Thang chấm</h2>
<div class="scroll-x"><table class="rubric"><thead><tr><th>Tiêu chí</th><th class="num">Điểm</th><th>Mức đạt tối thiểu</th></tr></thead><tbody>
${RUBRIC(d.ten).map(([t, d2, m]) => `<tr><td>${esc(t)}</td><td class="num">${d2}</td><td>${esc(m)}</td></tr>`).join("")}
<tr class="total"><td>Tổng</td><td class="num">100</td><td>Quy về thang 10</td></tr>
</tbody></table></div>
<p><b>Mức:</b> Xuất sắc 90–100 · Tốt 80–89 · Khá 65–79 · Đạt 50–64 · Chưa đạt dưới 50. <mark>Điểm sàn để đạt là 50</mark>, trong đó tiêu chí 1 và 2 mỗi cái phải được ít nhất một nửa số điểm.</p>
<p><b>Trừ điểm:</b> thiếu một trong bốn mục hồ sơ trừ 10; sản phẩm chỉ là dàn ý mô tả trừ 30; phát hiện dữ liệu bịa mà không tự sửa trừ 20; dùng dữ liệu thật của học sinh — chưa đạt, phải nộp lại.</p></section>

<section id="prompt"><h2>5. Prompt mẫu — bấm để sao chép</h2>
<p>Thay mọi phần trong <code>[NGOẶC VUÔNG]</code> bằng dữ liệu của mình. Giữ nguyên các dòng &ldquo;Ràng buộc&rdquo; — đó là phần phân biệt một câu lệnh tốt với một câu lệnh lười.</p>
${prompts}</section>

<section id="bang-kiem"><h2>6. Bảng kiểm trước khi nén tệp</h2>
<ul class="checklist">${[...KIEM_CHUNG, ...d.tuKiemTra].map((x, i) => `<li><label><input type="checkbox" data-kiem="${d.slug}-${i}"><span>${esc(x)}</span></label></li>`).join("")}</ul>
<p class="reset-line"><button type="button" class="btn ghost" data-reset-check>Xoá toàn bộ đánh dấu</button></p></section>

<footer class="exam-foot"><a href="index.html">← Danh sách đề thi các môn</a><a href="../mon-hoc/${d.slug}/">Xưởng bộ môn ${esc(d.ten)}</a></footer>
</main>
${sh.footer}
</body></html>`;
}

function indexPage(list, sh, version) {
  const cards = list.map((d) => `<a class="mon-card" href="${d.slug}.html"><img src="../mon-hoc/assets/${d.slug}.svg" width="64" height="48" alt="" loading="lazy"><b>${esc(d.ten)}</b><small>${esc(d.moTaNgan)}</small><span>3 nhóm sản phẩm · 3 prompt mẫu</span></a>`).join("");
  return `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Đề kiểm tra thực hành cuối khoá · 13 môn · Sư phạm số THCS</title>
<meta name="description" content="Đề thực hành cuối khoá cho 13 môn THCS: mỗi môn một đề riêng, ba nhóm sản phẩm để chọn, prompt mẫu sao chép được.">
<meta name="theme-color" content="#153553"><meta property="og:title" content="Đề kiểm tra thực hành cuối khoá">
<meta property="og:image" content="${BASE}/assets/social-cover.jpg"><link rel="icon" href="../assets/favicon.svg">
<link rel="stylesheet" href="../assets/style.css"><link rel="stylesheet" href="../assets/ui.css?v=${version}">
<link rel="stylesheet" href="de-thi.css?v=${version}">
<script defer src="../assets/ui.js?v=${version}"></script><script defer src="de-thi.js?v=${version}"></script>
<link rel="canonical" href="${BASE}/de-thi/"></head>
<body data-ui-version="3">
<a class="skip" href="#main">Đến nội dung chính</a>
${sh.header}
<main id="main" class="wrap de-thi index">
<header class="exam-head">
  <div><p class="eyebrow">BỒI DƯỠNG GIÁO VIÊN PHỔ THÔNG</p><h1>Đề kiểm tra thực hành cuối khoá</h1>
  <p class="exam-sub">Mỗi môn một đề. Chọn nhóm sản phẩm, làm ở nhà, nộp kèm hồ sơ câu lệnh.</p></div>
  <div class="exam-tools"><button type="button" class="btn ghost" data-print>In / lưu PDF</button></div>
</header>
<div class="note"><b>Được phép và khuyến khích dùng AI.</b> Đề không kiểm tra trí nhớ mà kiểm tra một việc: thầy/cô có giao được cho agent tạo ra <b>một sản phẩm dùng được thật</b> cho giờ dạy của mình hay không. Điều kiện bắt buộc là khai báo đúng câu lệnh đã dùng và chứng minh đã tự kiểm tra kết quả.</div>
<h2>Chọn môn</h2>
<nav class="mon-grid" aria-label="Đề thi theo môn">${cards}</nav>
<h2>Thể lệ chung</h2>
<div class="scroll-x"><table class="rubric"><thead><tr><th>Nội dung</th><th>Quy định</th></tr></thead><tbody>
<tr><td>Sản phẩm</td><td>Một học liệu dùng được ngay, theo một trong ba nhóm: A bộ học liệu một tiết dạy, B sản phẩm chạy được hoặc tương tác, C bộ công cụ kiểm tra đánh giá.</td></tr>
<tr><td>Hồ sơ nộp</td><td>Một tệp <code>.zip</code> gồm 4 mục: <code>00-thong-tin.md</code>, <code>10-cau-lenh.md</code>, <code>20-san-pham/</code>, <code>30-kiem-tra.md</code>.</td></tr>
<tr><td>Thang chấm</td><td>100 điểm: sản phẩm dùng được ngay 30, bám sát chương trình môn 25, hiệu đính và kiểm chứng 20, hồ sơ câu lệnh 15, trình bày 10. Điểm sàn để đạt là 50.</td></tr>
<tr><td>Ràng buộc</td><td>Dữ liệu và trích dẫn phải khớp sách giáo khoa; không dùng dữ liệu thật của học sinh; không nộp nguyên văn bản máy viết.</td></tr>
</tbody></table></div>
<p class="index-foot">Chưa có đề môn nào của thầy cô? Đề được sinh tự động từ <code>scripts/de-thi/</code> — gửi yêu cầu cho ban tổ chức lớp.</p>
</main>
${sh.footer}
</body></html>`;
}

const files = (await readdir(DATA)).filter((f) => f.endsWith(".mjs")).map((f) => f.replace(/\.mjs$/, ""));
const missing = ORDER.filter((s) => !files.includes(s));
const extra = files.filter((s) => !ORDER.includes(s));
if (missing.length) console.warn("THIEU MON:", missing.join(", "));
if (extra.length) console.warn("MON LA:", extra.join(", "));

const MON_NAMES = {};
const list = [];
for (const slug of files) {
  const mod = await import(join(DATA, `${slug}.mjs`));
  const d = mod.default;
  if (d.slug !== slug) throw new Error(`${slug}: truong slug khop ten tep`);
  for (const k of ["slug", "ten", "moTaNgan", "goiY", "nhom", "dacThu", "tuKiemTra"])
    if (!d[k]) throw new Error(`${slug}: thieu truong ${k}`);
  if (d.nhom.length !== 3) throw new Error(`${slug}: nhom phai du 3`);
  MON_NAMES[slug] = d.ten;
  list.push(d);
}
list.sort((a, b) => ORDER.indexOf(a.slug) - ORDER.indexOf(b.slug));

const sh = await shell();
const version = "dethi2-20261128";
await mkdir(OUT, { recursive: true });
for (const d of list) await writeFile(join(OUT, `${d.slug}.html`), page(d, sh, version));
await writeFile(join(OUT, "index.html"), indexPage(list, sh, version));
console.log(`Da sinh ${list.length} trang mon + index vao docs/de-thi/`);

const SITEMAP = join(ROOT, "docs", "sitemap.xml");
try {
  let sm = await readFile(SITEMAP, "utf8");
  const urls = [`${BASE}/de-thi/`, ...list.map((d) => `${BASE}/de-thi/${d.slug}.html`)];
  const missing = urls.filter((u) => !sm.includes(`<loc>${u}</loc>`));
  if (missing.length) {
    sm = sm.replace("</urlset>", missing.map((u) => `<url><loc>${u}</loc></url>`).join("") + "\n</urlset>");
    await writeFile(SITEMAP, sm);
    console.log(`sitemap.xml: them ${missing.length} URL`);
  } else console.log("sitemap.xml: du bo URL de-thi");
} catch (e) { console.log("sitemap.xml: bo qua (" + (e.code || e.message) + ")"); }

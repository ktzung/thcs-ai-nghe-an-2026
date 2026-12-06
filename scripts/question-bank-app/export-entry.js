/* Local, binary exports. Student documents use an explicit public-field allowlist. */
import { PDFDocument, rgb } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import {
  Document, Paragraph, TextRun, Packer, Footer, PageNumber, AlignmentType,
  Table, TableRow, TableCell, WidthType, BorderStyle, LineRuleType, Tab, TabStopType, LeaderType,
} from 'docx';
import { zipSync } from 'fflate';

const MM = 72 / 25.4;
const A4 = { width: 210 * MM, height: 297 * MM };
const LETTERS = ['A', 'B', 'C', 'D'];
const DOCX_FONT = 'Times New Roman';
const UNIT = 100;
const text = value => String(value ?? '').normalize('NFC').replace(/\r\n?/g, '\n')
  .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').replace(/\t/g, '    ');
const bounded = (value, fallback, min, max) => Number.isFinite(Number(value)) && value !== '' && value != null
  ? Math.min(max, Math.max(min, Number(value))) : fallback;
const scoreUnits = value => Math.round(Number(value) * UNIT);
const score = units => (units / UNIT).toLocaleString('vi-VN', { maximumFractionDigits: 2 });

function prepare(paper, kind) {
  if (kind !== 'student' && kind !== 'teacher') throw new Error('Loại bản xuất phải là student hoặc teacher.');
  if (!paper || !Array.isArray(paper.questions) || !paper.questions.length) throw new Error('Đề chưa có câu hỏi.');
  const c = paper.config || {}, margins = typeof c.margins === 'number'
    ? { top: c.margins, right: c.margins, bottom: c.margins, left: c.margins } : c.margins || {};
  const config = {
    authority: text(c.authority), school: text(c.school), nation: text(c.nation), motto: text(c.motto),
    showMotto: c.showMotto !== false, title: text(c.title || 'ĐỀ KIỂM TRA'),
    term: text(c.term), year: text(c.year), subject: text(c.subject), grade: text(c.grade),
    duration: text(c.duration), footer: text(c.footer), showPoints: c.showPoints !== false,
    fontSize: bounded(c.fontSize, 12, 10, 16), essayLines: Math.round(bounded(c.essayLines, 7, 0, 60)),
    margins: Object.fromEntries(['top', 'right', 'bottom', 'left'].map(k => [k, bounded(margins[k], 20, 12, 30)])),
  };
  const questions = paper.questions.map((raw, index) => {
    if (!raw || !['TN', 'TL'].includes(raw.type)) throw new Error('Câu ' + (index + 1) + ' có loại không hợp lệ.');
    if (!Number.isFinite(Number(raw.points)) || Number(raw.points) < 0) throw new Error('Điểm câu ' + (index + 1) + ' không hợp lệ.');
    // Never spread raw: IDs, revisions, source and private keys must not enter student files or metadata.
    const q = { type: raw.type, text: text(raw.text), units: scoreUnits(raw.points), options: [] };
    if (q.type === 'TN') {
      if (!Array.isArray(raw.options) || raw.options.length !== 4) throw new Error('Câu ' + (index + 1) + ' cần đúng bốn phương án.');
      q.options = raw.options.map(text);
    }
    if (kind === 'teacher') {
      if (q.type === 'TN') {
        if (!Number.isInteger(raw.correctIndex) || raw.correctIndex < 0 || raw.correctIndex > 3) {
          throw new Error('Câu ' + (index + 1) + ' chưa có chỉ số đáp án đúng hợp lệ.');
        }
        q.correctIndex = raw.correctIndex;
      }
      q.answer = text(raw.answer); q.explanation = text(raw.explanation);
      q.rubric = Array.isArray(raw.rubric) ? raw.rubric.filter(row => row && text(row.criterion).trim())
        .map(row => ({ criterion: text(row.criterion), weight: Math.max(0, Number(row.weight) || 0) })) : [];
    }
    return q;
  });
  return { config, code: text(paper.code), kind, questions, totalUnits: questions.reduce((sum, q) => sum + q.units, 0) };
}

// Match core.splitPoints: integer cents, largest remainder, original criterion order for ties.
function rubricRows(q) {
  const provisional = !q.rubric?.length;
  const rows = provisional ? [{ criterion: 'Đáp ứng đúng và đầy đủ yêu cầu của câu hỏi; giáo viên cần xác nhận tiêu chí này.', weight: 1 }] : q.rubric;
  const positive = rows.reduce((sum, row) => sum + row.weight, 0);
  const weights = positive > 0 ? rows.map(row => row.weight) : rows.map(() => 1);
  const denominator = positive || rows.length;
  const allocations = weights.map((weight, index) => {
    const exact = q.units * weight / denominator, units = Math.floor(exact);
    return { index, units, remainder: exact - units };
  });
  const remaining = q.units - allocations.reduce((sum, row) => sum + row.units, 0);
  const ranked = allocations.slice().sort((a, b) => b.remainder - a.remainder || a.index - b.index);
  for (let i = 0; i < remaining; i++) ranked[i % ranked.length].units++;
  return { provisional, rows: rows.map((row, i) => ({ text: row.criterion, units: allocations[i].units })) };
}

function metadata(model) {
  const c = model.config;
  return [
    [c.term, c.year ? 'Năm học ' + c.year : ''].filter(Boolean).join('; '),
    [c.subject ? 'Môn: ' + c.subject : '', c.grade ? 'Lớp: ' + c.grade : ''].filter(Boolean).join('; '),
    [model.code ? 'Mã đề: ' + model.code : '', c.duration ? 'Thời gian: ' + c.duration + (/phút|min|giờ|hour|tiết/i.test(c.duration) ? '' : ' phút') : '',
      c.showPoints || model.kind === 'teacher' ? 'Tổng điểm: ' + score(model.totalUnits) : ''].filter(Boolean).join('; '),
  ].filter(Boolean);
}

function teacherBlocks(q) {
  const blocks = [];
  if (q.type === 'TN') blocks.push({ text: 'Đáp án: ' + LETTERS[q.correctIndex] + '. ' + q.options[q.correctIndex], bold: true });
  else blocks.push({ text: 'Đáp án tham khảo: ' + (q.answer || 'Giáo viên cần bổ sung đáp án trước khi sử dụng.'), bold: false });
  if (q.explanation) blocks.push({ text: 'Giải thích: ' + q.explanation });
  if (q.type === 'TL' || q.rubric?.length) {
    const rubric = rubricRows(q);
    blocks.push({ text: rubric.provisional ? 'Rubric tạm để giáo viên rà soát:' : 'Hướng dẫn chấm theo tiêu chí:', bold: true });
    rubric.rows.forEach((row, i) => blocks.push({ text: (i + 1) + '. ' + row.text + ' (' + score(row.units) + ' điểm)' }));
    blocks.push({ text: 'Cộng điểm câu: ' + score(q.units) + ' điểm.', bold: true });
  }
  return blocks;
}

function wrapPdf(value, font, size, width) {
  const result = [];
  for (const paragraph of text(value).split('\n')) {
    if (!paragraph.trim()) { result.push(''); continue; }
    let line = '';
    for (const word of paragraph.trim().split(/\s+/)) {
      const candidate = line ? line + ' ' + word : word;
      if (font.widthOfTextAtSize(candidate, size) <= width) { line = candidate; continue; }
      if (line) { result.push(line); line = ''; }
      if (font.widthOfTextAtSize(word, size) <= width) { line = word; continue; }
      // An unbroken URL or long token must wrap, rather than run beyond a page margin.
      for (const char of Array.from(word)) {
        if (line && font.widthOfTextAtSize(line + char, size) > width) { result.push(line); line = ''; }
        line += char;
      }
    }
    if (line) result.push(line);
  }
  return result.length ? result : [''];
}

/** Produce an A4 PDF with embedded Unicode fonts and selectable text. No HTML, canvas screenshots or network requests. */
export async function exportPdf(paper, kind, fonts) {
  const model = prepare(paper, kind), c = model.config;
  if (!(fonts?.regular instanceof Uint8Array) || !(fonts?.bold instanceof Uint8Array)) {
    throw new Error('Cần hai tệp font tiếng Việt regular và bold ở dạng Uint8Array để xuất PDF.');
  }
  const pdf = await PDFDocument.create(); pdf.registerFontkit(fontkit);
  const regular = await pdf.embedFont(fonts.regular, { subset: true });
  const bold = await pdf.embedFont(fonts.bold, { subset: true });
  pdf.setTitle(c.title); pdf.setAuthor(''); pdf.setSubject(kind === 'teacher' ? 'Đáp án và hướng dẫn chấm' : 'Đề kiểm tra');
  pdf.setCreator('Ngân hàng câu hỏi - xuất cục bộ'); pdf.setProducer('pdf-lib');
  const size = c.fontSize, lineHeight = size * 1.4;
  const left = c.margins.left * MM, right = A4.width - c.margins.right * MM, width = right - left;
  const top = A4.height - c.margins.top * MM, footerSize = Math.max(8, Math.min(10, size - 2));
  const footerLines = c.footer ? wrapPdf(c.footer, regular, footerSize, width) : [];
  const numberingLineCount = wrapPdf('Trang 9999/9999' + (model.code ? ' - Mã đề ' + model.code : ''), regular, footerSize, width).length;
  const footerLineHeight = footerSize * 1.3, footerHeight = (footerLines.length + numberingLineCount) * footerLineHeight;
  const bottom = Math.max(c.margins.bottom * MM, footerHeight + 13);
  const maxHeight = top - bottom;
  let page, y;
  function newPage() { page = pdf.addPage([A4.width, A4.height]); y = top; }
  newPage();
  function lines(value, options = {}) {
    const font = options.bold ? bold : regular, fontSize = options.size || size, indent = options.indent || 0;
    return wrapPdf(value, font, fontSize, width - indent).map(str => ({ str, font, size: fontSize,
      indent, align: options.align || 'left', height: options.height || fontSize * 1.4, rule: options.rule || false }));
  }
  function drawLine(row) {
    if (row.rule) page.drawLine({ start: { x: left + row.indent, y: y - row.height + 3 },
      end: { x: right, y: y - row.height + 3 }, thickness: .45, color: rgb(.7, .7, .7), dashArray: [1, 3] });
    else if (row.str) {
      const tw = row.font.widthOfTextAtSize(row.str, row.size);
      const x = row.align === 'center' ? left + (width - tw) / 2 : left + row.indent;
      page.drawText(row.str, { x, y: y - row.size, font: row.font, size: row.size, color: rgb(0, 0, 0) });
    }
    y -= row.height;
  }
  function block(rows, keep = false, continuation = '') {
    const height = rows.reduce((sum, row) => sum + row.height, 0);
    if (rows.every(row => row.space)) { y = Math.max(bottom, y - height); return; }
    if (keep && height <= maxHeight && y - height < bottom) newPage();
    // A heading and its first two lines must not become stranded at the foot of a page.
    const startHeight = rows.slice(0, Math.min(3, rows.length)).reduce((sum, row) => sum + row.height, 0);
    if (startHeight <= maxHeight && y - startHeight < bottom) newPage();
    rows.forEach((row, i) => {
      if (y - row.height < bottom && row.space) { y = bottom; return; }
      if (y - row.height < bottom) {
        newPage();
        if (i > 0 && continuation) lines(continuation, { bold: true, size: Math.max(9, size - 1) }).forEach(drawLine);
      }
      drawLine(row);
    });
  }
  const spacer = height => ({ str: '', font: regular, size, height, space: true });
  const headerSize = Math.min(size, 11), gap = 16, columnWidth = (width - gap) / 2;
  function column(values, x, colWidth) {
    const rows = values.flatMap(row => wrapPdf(row.value, row.bold ? bold : regular, headerSize, colWidth)
      .map(str => ({ str, font: row.bold ? bold : regular })));
    rows.forEach((row, i) => {
      if (!row.str) return;
      const tw = row.font.widthOfTextAtSize(row.str, headerSize);
      page.drawText(row.str, { x: x + (colWidth - tw) / 2, y: y - headerSize - i * headerSize * 1.35,
        size: headerSize, font: row.font, color: rgb(0, 0, 0) });
    });
    return rows.length * headerSize * 1.35;
  }
  const authority = [{ value: c.authority, bold: false }, { value: c.school, bold: true }].filter(row => row.value);
  const national = c.showMotto ? [{ value: c.nation, bold: true }, { value: c.motto, bold: false }].filter(row => row.value) : [];
  const headerRows = values => values.reduce((sum, row) => sum + wrapPdf(row.value, row.bold ? bold : regular, headerSize, national.length ? columnWidth : width).length, 0);
  const headerHeight = Math.max(headerRows(authority), headerRows(national)) * headerSize * 1.35;
  if (headerHeight > maxHeight * .55) {
    for (const row of authority.concat(national)) block(lines(row.value, { bold: row.bold, size: headerSize, align: 'center' }), true);
    block([spacer(12)]);
  } else if (national.length) {
    const first = column(authority, left, columnWidth), second = column(national, left + columnWidth + gap, columnWidth);
    y -= Math.max(first, second) + 12;
  } else if (authority.length) y -= column(authority, left, width) + 12;
  block(lines(c.title, { bold: true, size: Math.min(18, size + 2), align: 'center' }), true);
  if (kind === 'teacher') block(lines('ĐÁP ÁN VÀ HƯỚNG DẪN CHẤM', { bold: true, align: 'center' }), true);
  for (const row of metadata(model)) block(lines(row, { align: 'center' }), true);
  block([spacer(10)]);
  if (kind === 'student') {
    block(lines('Họ và tên: ............................................................  Lớp: ....................'), true);
    block([spacer(7)]);
  }
  model.questions.forEach((q, index) => {
    const label = 'Câu ' + (index + 1), suffix = c.showPoints || kind === 'teacher' ? ' (' + score(q.units) + ' điểm)' : '';
    const rows = lines(label + '.' + suffix, { bold: true }).concat(lines(q.text));
    if (q.type === 'TN') q.options.forEach((option, i) => rows.push(...lines(LETTERS[i] + '. ' + option, { indent: 12 })));
    const blankRows = kind === 'student' && q.type === 'TL'
      ? Array.from({ length: c.essayLines }, () => ({ str: '', font: regular, size, indent: 0, height: lineHeight * 1.2, rule: true })) : [];
    const teacher = kind === 'teacher' ? teacherBlocks(q) : [];
    const teacherRows = teacher.flatMap(item => lines(item.text, { bold: item.bold, indent: item.bold ? 0 : 10 }));
    const complete = rows.concat(blankRows, teacherRows);
    // Keep a whole short question (including its answer space) together; large questions split only between text lines.
    if (complete.reduce((sum, row) => sum + row.height, 0) <= maxHeight) block(complete, true, label + ' (tiếp)');
    else {
      block(rows, true, label + ' (tiếp)');
      if (blankRows.length) block(blankRows, false, label + ' (phần làm bài tiếp)');
      for (const item of teacher) block(lines(item.text, { bold: item.bold, indent: item.bold ? 0 : 10 }), true, label + ' (hướng dẫn chấm tiếp)');
    }
    block([spacer(9)]);
  });
  const pages = pdf.getPages();
  pages.forEach((p, index) => {
    const footY = 10 + footerHeight;
    footerLines.forEach((str, line) => p.drawText(str, { x: left + (width - regular.widthOfTextAtSize(str, footerSize)) / 2,
      y: footY - footerSize - line * footerLineHeight, size: footerSize, font: regular, color: rgb(.25, .25, .25) }));
    const pageLabel = 'Trang ' + (index + 1) + '/' + pages.length + (model.code ? ' - Mã đề ' + model.code : '');
    // Code may be long; footer numbering still wraps within the same selected margins.
    const numbering = wrapPdf(pageLabel, regular, footerSize, width);
    numbering.forEach((str, line) => p.drawText(str, { x: left + (width - regular.widthOfTextAtSize(str, footerSize)) / 2,
      y: 10 + (numbering.length - 1 - line) * footerLineHeight, size: footerSize, font: regular, color: rgb(.25, .25, .25) }));
  });
  return pdf.save();
}

/** Produce a real Office Open XML document with editable native paragraphs, runs and PAGE/NUMPAGES fields. */
export async function exportDocx(paper, kind) {
  const model = prepare(paper, kind), c = model.config, size = c.fontSize;
  const twips = mm => Math.round(mm * 1440 / 25.4);
  function runs(value, options = {}) {
    return text(value).split('\n').map((line, i) => new TextRun({ text: line, break: i ? 1 : 0,
      font: DOCX_FONT, size: (options.size || size) * 2, bold: !!options.bold, color: '000000' }));
  }
  function paragraph(value, options = {}) {
    return new Paragraph({ children: runs(value, options), alignment: options.center ? AlignmentType.CENTER : AlignmentType.LEFT,
      spacing: { before: 0, after: options.after ?? 70, line: 288, lineRule: LineRuleType.AUTO },
      keepNext: !!options.keepNext, keepLines: false, widowControl: true,
      ...(options.indent ? { indent: { left: options.indent } } : {}) });
  }
  const body = [], headerSize = Math.min(11, size);
  const authority = [c.authority && paragraph(c.authority, { center: true, size: headerSize, keepNext: true }),
    c.school && paragraph(c.school, { center: true, size: headerSize, bold: true, keepNext: true })].filter(Boolean);
  const national = c.showMotto ? [c.nation && paragraph(c.nation, { center: true, size: headerSize, bold: true, keepNext: true }),
    c.motto && paragraph(c.motto, { center: true, size: headerSize, keepNext: true })].filter(Boolean) : [];
  if (national.length) {
    const noBorder = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
    const innerWidth = twips(210 - c.margins.left - c.margins.right), half = Math.floor(innerWidth / 2);
    body.push(new Table({ width: { size: innerWidth, type: WidthType.DXA }, columnWidths: [half, innerWidth - half],
      borders: { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder, insideHorizontal: noBorder, insideVertical: noBorder },
      rows: [new TableRow({ children: [authority, national].map(children => new TableCell({
        width: { size: half, type: WidthType.DXA }, margins: { top: 0, bottom: 50, left: 30, right: 30 },
        children: children.length ? children : [paragraph('')],
      })) })] }));
  } else body.push(...authority);
  body.push(paragraph(c.title, { center: true, bold: true, size: Math.min(18, size + 2), keepNext: true, after: 100 }));
  if (kind === 'teacher') body.push(paragraph('ĐÁP ÁN VÀ HƯỚNG DẪN CHẤM', { center: true, bold: true, keepNext: true }));
  metadata(model).forEach(value => body.push(paragraph(value, { center: true, keepNext: true })));
  if (kind === 'student') body.push(paragraph('Họ và tên: ............................................................  Lớp: ....................', { after: 180 }));
  else body.push(paragraph('', { after: 100 }));
  const charsPerLine = Math.max(25, Math.floor((210 - c.margins.left - c.margins.right) * MM / (size * .53)));
  const pageLines = Math.floor((297 - c.margins.top - c.margins.bottom) * MM / (size * 1.4));
  const chunkLimit = Math.max(180, Math.min(700, charsPerLine * 7));
  function chunks(value) {
    const result = [];
    for (let part of text(value).split('\n')) {
      while (part.length > chunkLimit) {
        let end = part.lastIndexOf(' ', chunkLimit);
        if (end < chunkLimit / 2) end = chunkLimit;
        result.push(part.slice(0, end)); part = part.slice(end).trimStart();
      }
      result.push(part);
    }
    return result;
  }
  model.questions.forEach((q, index) => {
    const label = 'Câu ' + (index + 1) + '.' + (c.showPoints || kind === 'teacher' ? ' (' + score(q.units) + ' điểm)' : '');
    body.push(paragraph(label, { bold: true, keepNext: true, after: 40 }));
    const estimatedLines = 1 + [q.text, ...q.options].reduce((sum, value) => sum + text(value).split('\n')
      .reduce((n, part) => n + Math.max(1, Math.ceil(part.length / charsPerLine)), 0), 0);
    const shortGroup = estimatedLines < pageLines * .65;
    const keepEssayBlock = shortGroup && estimatedLines + c.essayLines * 1.4 < pageLines * .9;
    const stems = chunks(q.text);
    stems.forEach((value, i) => body.push(paragraph(value, { keepNext: shortGroup &&
      (i < stems.length - 1 || q.type === 'TN' || kind === 'teacher' || c.essayLines > 0), after: i < stems.length - 1 ? 20 : 50 })));
    if (q.type === 'TN') q.options.forEach((option, i) => {
      const parts = chunks(LETTERS[i] + '. ' + option);
      parts.forEach((part, j) => body.push(paragraph(part, { indent: 180, keepNext: shortGroup &&
        (j < parts.length - 1 || i < 3 || kind === 'teacher'), after: j < parts.length - 1 ? 20 : 35 })));
    });
    if (kind === 'student' && q.type === 'TL') {
      for (let line = 0; line < c.essayLines; line++) body.push(new Paragraph({ children: [new TextRun({ children: [new Tab()], font: DOCX_FONT, size: size * 2, color: 'A0A0A0' })],
        spacing: { before: 0, after: 0, line: Math.round(size * 20 * 1.65), lineRule: LineRuleType.AT_LEAST },
        tabStops: [{ type: TabStopType.RIGHT, position: twips(210 - c.margins.left - c.margins.right) - 20, leader: LeaderType.DOT }],
        keepNext: keepEssayBlock && line < c.essayLines - 1, widowControl: true }));
    }
    if (kind === 'teacher') teacherBlocks(q).forEach((item, i, items) => {
      const parts = chunks(item.text);
      parts.forEach((part, j) => body.push(paragraph(part, { bold: item.bold, indent: item.bold ? 0 : 140,
        keepNext: item.bold && parts.length === 1 && i < items.length - 1, after: j < parts.length - 1 ? 20 : 60 })));
    });
    body.push(paragraph('', { after: 90 }));
  });
  const footerSize = Math.max(8, Math.min(10, size - 2));
  const footer = new Footer({ children: [
    ...(c.footer ? [paragraph(c.footer, { center: true, size: footerSize, after: 20 })] : []),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 0, after: 0 },
      children: [new TextRun({ font: DOCX_FONT, size: footerSize * 2, children: ['Trang ', PageNumber.CURRENT, '/', PageNumber.TOTAL_PAGES,
        ...(model.code ? [' - Mã đề ' + model.code] : [])] })] }),
  ] });
  const doc = new Document({ title: c.title, creator: '', lastModifiedBy: '', description: kind === 'teacher' ? 'Đáp án và hướng dẫn chấm' : 'Đề kiểm tra',
    styles: { default: { document: { run: { font: DOCX_FONT, size: size * 2, color: '000000' },
      paragraph: { spacing: { after: 70, line: 288, lineRule: LineRuleType.AUTO } } } } },
    features: { updateFields: true },
    sections: [{ properties: { page: { size: { width: twips(210), height: twips(297) },
      margin: { top: twips(c.margins.top), right: twips(c.margins.right), bottom: twips(c.margins.bottom), left: twips(c.margins.left),
        header: twips(5), footer: twips(5) }, pageNumbers: { start: 1 } } }, footers: { default: footer }, children: body }],
  });
  return new Uint8Array(await Packer.toArrayBuffer(doc));
}

/** One synchronous ZIP download, containing only the explicit files supplied by the caller. */
export function exportZip(entries) {
  if (!Array.isArray(entries) || !entries.length) throw new Error('Chưa có tệp để đóng gói.');
  const files = Object.create(null);
  for (const entry of entries) {
    const name = text(entry?.name);
    if (!name || name === '.' || name === '..' || /[\\/\u0000-\u001f]/.test(name)) throw new Error('Tên tệp ZIP không hợp lệ.');
    if (Object.hasOwn(files, name)) throw new Error('Tên tệp ZIP bị trùng: ' + name);
    if (!(entry.bytes instanceof Uint8Array)) throw new Error('Nội dung tệp ZIP phải là Uint8Array.');
    files[name] = entry.bytes;
  }
  return zipSync(files, { level: 6 });
}

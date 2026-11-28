'use strict';
/* Trang de thi: sao chep prompt, tai .txt, in, bang kiem luu tren may, chuyen mon */
(() => {
  const status = (btn, msg) => {
    const line = btn.closest('.prompt-actions')?.querySelector('.copy-status');
    if (line) line.textContent = msg;
  };

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;left:-9999px;top:0';
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch { ok = false; }
      ta.remove();
      return ok;
    }
  }

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const box = document.getElementById(btn.dataset.copy);
      if (!box) return;
      const ok = await copyText(box.textContent.trim());
      btn.textContent = ok ? 'Đã sao chép' : 'Bôi đen rồi nhấn Ctrl+C';
      status(btn, ok ? 'Dán vào Qoder, Antigravity hoặc ChatGPT, thay các phần trong [NGOẶC VUÔNG] trước khi gửi.'
                     : 'Trình duyệt chặn clipboard: đã chọn câu lệnh, nhấn Ctrl+C hoặc ⌘C.');
      setTimeout(() => { btn.textContent = 'Sao chép prompt'; status(btn, ''); }, 6000);
    });
  });

  document.querySelectorAll('[data-download]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const box = document.getElementById(btn.dataset.download);
      if (!box) return;
      const url = URL.createObjectURL(new Blob([box.textContent.trim()], { type: 'text/plain;charset=utf-8' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = btn.dataset.name || 'prompt.txt';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    });
  });

  document.querySelectorAll('[data-print]').forEach((btn) => btn.addEventListener('click', () => window.print()));

  const switcher = document.getElementById('mon-switch');
  if (switcher) switcher.addEventListener('change', () => { location.href = switcher.value; });

  const KEY = 'de-thi-kiem-tra';
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { saved = {}; }
  document.querySelectorAll('.checklist input').forEach((box) => {
    if (saved[box.dataset.kiem]) box.checked = true;
    box.addEventListener('change', () => {
      saved[box.dataset.kiem] = box.checked;
      try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* máy chặn lưu: bỏ qua */ }
    });
  });
  const reset = document.querySelector('[data-reset-check]');
  if (reset) reset.addEventListener('click', () => {
    document.querySelectorAll('.checklist input').forEach((box) => {
      box.checked = false;
      delete saved[box.dataset.kiem];
    });
    try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* bỏ qua */ }
  });
})();

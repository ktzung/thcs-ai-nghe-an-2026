/* THCS AI Pedagogy 2026 — web slide viewer */
(function () {
  'use strict';

  var D = window.DECK;
  var I = window.ICONS || { svg: function () { return ''; }, pick: function () { return 'layers'; }, CH: {} };
  var $ = function (s, r) { return (r || document).querySelector(s); };

  var stage = $('#stage');
  var V = [];          // virtual slides
  var cur = -1;
  var scale = 1;
  var menuOpen = false;
  var helpOpen = false;
  var idleTimer = null;

  /* ---------- design layer: card radius, header sheen, section icons ---------- */
  var TIP_L = 0, TIP_R = 0.25;   // chevron/arrow text inset, calibrated against the LibreOffice render
  var DARK_FILL = {    '#073B83': 1, '#168B85': 1, '#C83E3E': 1, '#0756B8': 1,
    '#E5A038': 1, '#6B7789': 1, '#368C57': 1, '#7950B3': 1
  };

  function textOf(o) {
    if (!o || !o.t || !o.t.p) return '';
    var s = '';
    o.t.p.forEach(function (p) { (p.r || []).forEach(function (r) { s += r.t; }); });
    return s.replace(/\s+/g, ' ').trim();
  }

  /* ---------- content hygiene: redundant bullets, blank lines ---------- */
  function normTxt(t) {
    return norm(t).replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function tokenSet(t) {
    var out = {}, n = 0;
    normTxt(t).split(' ').forEach(function (w) {
      if (w.length > 2 && !out[w]) { out[w] = 1; n++; }
    });
    return { w: out, n: n };
  }
  function similar(a, b) {
    var A = tokenSet(a), B = tokenSet(b);
    if (A.n < 5 || B.n < 5) return 0;
    var inter = 0;
    for (var k in A.w) if (B.w[k]) inter++;
    var cont = inter / Math.min(A.n, B.n);
    var jac = inter / (A.n + B.n - inter);
    return cont >= 0.75 && jac >= 0.28 ? cont : 0;
  }
  function pruneBullets(s) {
    var sh = s.shapes || [];
    var i, j, o;
    for (i = 0; i < sh.length; i++) {
      o = sh[i];
      if (!o.t || !o.t.p) continue;
      var first = o.t.p[0];
      if (first && first.r && first.r.length) first.r[0].t = first.r[0].t.replace(/^[-–•·]\s+/, '');
    }
    // duplicate bullets inside one card: drop the shorter restatement
    for (i = 0; i < sh.length; i++) {
      o = sh[i];
      if (!(o.k === 'r' && o.f === '#FFFFFF' && o.bd && o.w > 300 && o.h > 80)) continue;
      var rows = [];
      for (j = 0; j < sh.length; j++) {
        var b = sh[j];
        if (b === o || b._hide || !b.t) continue;
        if (b.x < o.x - 1 || b.x + b.w > o.x + o.w + 1 || b.y < o.y - 1 || b.y + b.h > o.y + o.h + 1) continue;
        if (b.y + b.h / 2 < o.y + 34) continue;
        rows.push(b);
      }
      var bullets = rows.filter(function (r) {
        return r.w <= 26 && r.h <= 24 && textOf(r).length <= 2;
      });
      var texts = rows.filter(function (r) { return r.w > 40 && textOf(r).length > 25; });
      for (var a = 0; a < bullets.length; a++) {
        var mtxt = null, md = 1e9;
        for (var c = 0; c < texts.length; c++) {
          var t = texts[c];
          if (t.x < bullets[a].x + bullets[a].w || t.x > bullets[a].x + bullets[a].w + 50) continue;
          if (!(t.y < bullets[a].y + bullets[a].h + 6 && t.y + t.h > bullets[a].y - 6)) continue;
          var d = Math.abs(t.y - bullets[a].y);
          if (d < md) { md = d; mtxt = t; }
        }
        bullets[a]._bulletText = mtxt || null;
      }
      var bl = bullets.filter(function (m) { return m._bulletText; });
      for (var x = 0; x < bl.length; x++) {
        for (var y = x + 1; y < bl.length; y++) {
          var ta = textOf(bl[x]._bulletText), tb = textOf(bl[y]._bulletText);
          if (!similar(ta, tb)) continue;
          var drop = ta.length <= tb.length ? bl[x] : bl[y];
          drop._hide = true;
          drop._bulletText._hide = true;
          // hide the decorative dot that sits beside the removed marker
          sh.forEach(function (q) {
            if (q._hide || q.t) return;
            if (q.x >= drop.x - 3 && q.x + q.w <= drop.x + drop.w + 12 &&
                q.y >= drop.y - 3 && q.y + q.h <= drop.y + drop.h + 3) q._hide = true;
          });
        }
      }
    }
  }

  /* ---------- whitespace: stretch bullet rows inside simple cards ---------- */
  function tightenCard(sh, panel, hdr) {
    var top = hdr.y + hdr.h + 4, bot = panel.y + panel.h - 8;
    if (bot - top < 40) return;
    var kids = [];
    for (var j = 0; j < sh.length; j++) {
      var b = sh[j];
      if (b === panel || b === hdr || b._hide) continue;
      if (b.y + b.h / 2 < hdr.y + hdr.h) continue;
      if (b.x < panel.x - 10 || b.x + b.w > panel.x + panel.w + 10 ||
          b.y < panel.y - 10 || b.y + b.h > panel.y + panel.h + 10) continue;
      kids.push(b);
    }
    if (!kids.length || kids.length > 20) return;
    for (j = 0; j < kids.length; j++) {
      var k = kids[j];
      if (k.k === 'ln') return;
      if (k.f && k.f !== 'None' && k.f !== '#FFFFFF' && k.w * k.h > 900) return;
      if (k.h > 160) return;
    }
    kids.sort(function (a, b) { return a.y - b.y; });
    var rows = [], r;
    kids.forEach(function (k) {
      r = rows[rows.length - 1];
      if (r && k.y < r.bottom - 2) { r.items.push(k); r.bottom = Math.max(r.bottom, k.y + k.h); }
      else rows.push({ top: k.y, bottom: k.y + k.h, items: [k] });
    });
    var lastBottom = rows[rows.length - 1].bottom;
    var contentH = lastBottom - rows[0].top;
    var avail = bot - top;
    if (contentH > avail - 6 || lastBottom > bot + 1) return;
    if (rows.length > 1) {
      var topGap = rows[0].top - top;
      if (topGap > 30) {
        var up = Math.min(topGap - 14, 40);
        rows.forEach(function (r) {
          r.items.forEach(function (k) { k.y -= up; });
          r.top -= up; r.bottom -= up;
        });
        lastBottom -= up;
      }
    }
    if (rows.length === 1) {
      var slack = bot - lastBottom;
      if (slack <= 24) return;
      var dy = Math.round((avail - contentH) / 2 - (rows[0].top - top));
      if (dy <= 0 || dy > slack - 12) return;
      rows[0].items.forEach(function (k) { k.y += dy; });
      return;
    }
    var extra = bot - lastBottom;
    if (extra <= 6) return;
    var MAXGAP = 44;
    var share = extra / (rows.length - 1);
    var shift = 0;
    for (var i = 1; i < rows.length; i++) {
      var gap = rows[i].top - rows[i - 1].bottom;
      shift += Math.max(0, Math.min(share, MAXGAP - gap));
      rows[i].items.forEach(function (k) { k.y += shift; });
    }
    // balance whatever slack is left between top and bottom padding
    var topSlack = rows[0].top - top;
    var botSlack = bot - (lastBottom + shift);
    var dyc = Math.floor((botSlack - topSlack) / 2);
    if (dyc > 6 && botSlack - dyc >= 12) {
      rows.forEach(function (r) { r.items.forEach(function (k) { k.y += dyc; }); });
    }
  }
  function optimize(s) {
    var sh = s.shapes || [];
    for (var i = 0; i < sh.length; i++) {
      var o = sh[i];
      if (!(o.k === 'r' && o.f === '#FFFFFF' && o.bd && o.w > 300 && o.h > 80)) continue;
      var hdr = null;
      for (var j = 0; j < sh.length; j++) {
        var b = sh[j];
        if (j !== i && DARK_FILL[b.f] &&
            Math.abs(b.x - o.x) < 1.5 && Math.abs(b.y - o.y) < 1.5 &&
            Math.abs(b.w - o.w) < 1.5 && b.h < 48) { hdr = b; break; }
      }
      if (hdr) tightenCard(sh, o, hdr);
    }
  }

  function decorate(s, ch) {
    var sh = s.shapes || [];
    var mods = s._mods = {};
    var hdrs = s._hdrs = [];
    var i, j, o, b;

    // white panels -> 10px radius; the dark bar capping a panel follows it
    for (i = 0; i < sh.length; i++) {
      o = sh[i];
      if (!(o.k === 'r' && o.f === '#FFFFFF' && o.bd && o.w > 300 && o.h > 80)) continue;
      mods[i] = (mods[i] || 0) | 1;
      for (j = 0; j < sh.length; j++) {
        b = sh[j];
        if (j !== i && DARK_FILL[b.f] &&
            Math.abs(b.x - o.x) < 1.5 && Math.abs(b.y - o.y) < 1.5 &&
            Math.abs(b.w - o.w) < 1.5 && b.h < 48) {
          mods[j] = (mods[j] || 0) | 2;
        }
      }
    }

    // numbered section header bars -> sheen + keyword icon on the right
    for (i = 0; i < sh.length; i++) {
      o = sh[i];
      if (!DARK_FILL[o.f] || !(o.h >= 18 && o.h <= 38 && o.w >= 180)) continue;
      var chip = null;
      for (j = 0; j < sh.length; j++) {
        b = sh[j];
        if (b === o) continue;
        if ((b.k === 'rr' || b.k === 'r') && b.w <= 44 && b.h <= 44 &&
            b.x >= o.x - 6 && b.x <= o.x + 42 &&
            b.y >= o.y - 3 && b.y <= o.y + o.h + 3) { chip = b; break; }
      }
      if (!chip) continue;
      var title = textOf(o);
      if (title.length < 2) {
        for (j = 0; j < sh.length; j++) {
          var t = sh[j];
          if (!t.t || t === chip) continue;
          if (t.y < o.y + o.h - 1 && t.y + t.h > o.y + 1 && t.x >= o.x - 2 && t.x < o.x + o.w - 8) {
            var tt = textOf(t);
            if (tt.length >= 2 && tt.length <= 80) { title = tt; break; }
          }
        }
      }
      if (title.length < 2) continue;
      mods[i] = (mods[i] || 0) | 4;
      if (title.length * 7.9 > o.w - 56) continue;   // long title: skip icon, keep sheen
      var size = Math.max(10, Math.min(15, Math.round(o.h - 9)));
      hdrs.push({ x: o.x, y: o.y, w: o.w, h: o.h, s: size, icon: I.pick(title, ch && ch.id) });
    }
  }

  /* ---------- build virtual deck ---------- */
  function buildDeck() {
    V.push({ type: 'cover' });
    V.push({ type: 'agenda' });
    D.chapters.forEach(function (ch) {
      V.push({ type: 'div', ch: ch });
      D.slides.filter(function (s) { return s.ch === ch.id; })
        .sort(function (a, b) { return a.n - b.n; })
        .forEach(function (s) {
          s._code = ch.id + '-' + pad2(s.n);
          pruneBullets(s);
          decorate(s, ch);
          optimize(s);
          V.push({ type: 'slide', s: s, ch: ch });
        });
    });
    // remember divider index per chapter for agenda / tiles
    D.chapters.forEach(function (ch) {
      for (var i = 0; i < V.length; i++) {
        if (V[i].type === 'div' && V[i].ch.id === ch.id) { ch._vi = i; break; }
      }
    });
  }

  function divIndex(chId) {
    for (var i = 0; i < V.length; i++) {
      if (V[i].type === 'div' && V[i].ch.id === chId) return i;
    }
    return 0;
  }

  /* ---------- helpers ---------- */
  function el(tag, cls, style) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (style) n.setAttribute('style', style);
    return n;
  }
  function px(v) { return (Math.round(v * 100) / 100) + 'px'; }
  function pt2px(v) { return v * 4 / 3; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function norm(s) {
    return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  }

  var SHORT = {
    CD01: 'Pháp lý & khung năng lực số',
    CD02: 'An toàn mạng & đạo đức AI',
    CD03: 'Sư phạm số & kế hoạch bài dạy',
    CD04: 'Học liệu đa phương tiện & trò chơi',
    CD05: 'Khảo thí số & trợ lý ảo',
    CD06: 'Quản trị số & kế hoạch hành động'
  };

  /* ---------- shapes ---------- */
  function frameStyle(o) {
    return 'left:' + px(o.x) + ';top:' + px(o.y) + ';width:' + px(o.w) + ';height:' + px(o.h);
  }

  function tipOf(o) {
    return o.k === 'hp' ? Math.min(o.w, o.h) * ((o.adj == null ? 50000 : o.adj) / 100000) : 0;
  }

  function buildShape(o, mod) {
    var k = o.k;
    if (k === 'ln') return buildLine(o);

    var n = el('div', 'sh');
    var st = frameStyle(o);
    var fill = o.f && o.f !== 'None' ? o.f : null;
    if (fill) st += ';background:' + fill;
    if (o.sh) n.classList.add('shadow');

    if (k === 'rr') {
      var adj = (o.adj == null ? 50000 : o.adj) / 100000;
      st += ';--r:' + px(adj * Math.min(o.w, o.h));
      n.classList.add('rr');
    } else if (k === 'o' || k === 'ov') {
      n.classList.add('ov');
    } else if (k === 'hp') {
      st += ';--tip:' + px(tipOf(o));
      n.classList.add('hp');
    }

    // design layer
    if (mod) {
      if (mod & 1) { st += ';border-radius:10px'; n.classList.add('card'); }
      else if (mod & 2) { st += ';border-radius:10px 10px 0 0'; n.classList.add('hdr'); }
      if (mod & 4) st += ';background-image:linear-gradient(180deg,rgba(255,255,255,.15),rgba(255,255,255,0) 60%)';
    }
    if (k === 'rr' && o.f === '#FFFFFF' && o.w <= 24 && o.h <= 24) n.classList.add('chip');

    if (o.bd) {
      var bw = Math.max(0.6, pt2px(o.bd[1]));
      st += ';border:' + px(bw) + ' solid ' + o.bd[0]; // border-box keeps the source geometry
    }

    n.setAttribute('style', st);
    return n;
  }

  function buildLine(o) {
    var t = Math.max(1, pt2px(o.lw || 1));
    var n = el('div', 'sh ln');
    var st;
    if (o.w >= o.h) {
      st = 'left:' + px(o.x) + ';top:' + px(o.y + o.h / 2 - t / 2) +
           ';width:' + px(Math.max(o.w, 0.5)) + ';height:' + px(t);
    } else {
      st = 'left:' + px(o.x + o.w / 2 - t / 2) + ';top:' + px(o.y) +
           ';height:' + px(Math.max(o.h, 0.5)) + ';width:' + px(t);
    }
    if (o.f && o.f !== 'None') st += ';background:' + o.f;
    n.setAttribute('style', st);
    return n;
  }

  /* ---------- accessibility: WCAG AA ink ---------- */
  function lumRGB(rgb) {
    var f = function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(rgb[0]) + 0.7152 * f(rgb[1]) + 0.0722 * f(rgb[2]);
  }
  function contrast(a, b) {
    var L1 = lumRGB(a), L2 = lumRGB(b);
    return (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
  }
  function rgbStr(s) {
    s = String(s);
    var m = s.match(/[\d.]+/g);
    if (!m) return null;
    if (m.length > 3 && +m[3] < 0.98) return null;   // translucent or empty: not a solid ground
    return [Math.round(+m[0]), Math.round(+m[1]), Math.round(+m[2])];
  }
  function hexOf(rgb) {
    return '#' + rgb.map(function (v) { return ('0' + Math.max(0, Math.min(255, v)).toString(16)).slice(-2); }).join('').toUpperCase();
  }
  // WCAG AA ink against the colour actually composited under the glyphs
  function inkFix(c, b, target) {
    if (contrast(c, b) >= target) return null;
    var best = null, bestCR = contrast(c, b);
    [[23, 36, 58], [255, 255, 255], [0, 0, 0]].forEach(function (toward) {
      for (var t = 5; t <= 100; t += 5) {
        var mix = [0, 1, 2].map(function (i) { return Math.round(c[i] + (toward[i] - c[i]) * t / 100); });
        var cr = contrast(mix, b);
        if (cr > bestCR) { bestCR = cr; best = mix; }
        if (cr >= target) return mix;
      }
    });
    return best ? hexOf(best) : null;
  }


  function bgAt(sl, painted, x, y) {
    for (var i = painted.length - 1; i >= 0; i--) {
      var q = painted[i];
      if (x >= q.r.left && x <= q.r.right && y >= q.r.top && y <= q.r.bottom) return q.c;
    }
    return null;
  }
  // ink is corrected last, once the geometry it sits on is final
  function inkPass(sl) {
    var painted = [];
    Array.prototype.forEach.call(sl.querySelectorAll('.sh'), function (d) {
      var c = rgbStr(getComputedStyle(d).backgroundColor);
      if (!c) return;
      var r = d.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) return;
      painted.push({ r: r, c: c });
    });
    Array.prototype.forEach.call(sl.querySelectorAll('.tbx span'), function (s) {
      if (!s.textContent.trim()) return;
      var r = s.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) return;
      var bg = bgAt(sl, painted, r.left + r.width / 2, r.top + Math.min(r.height / 2, 6));
      if (!bg) {
        for (var n = s.parentElement; n && n !== sl.parentElement; n = n.parentElement) {
          var st = getComputedStyle(n);
          if (st.backgroundImage && st.backgroundImage !== 'none') return;   // gradient: not measurable
          bg = rgbStr(st.backgroundColor);
          if (bg) break;
        }
      }
      if (!bg) return;
      var fg = rgbStr(getComputedStyle(s).color);
      if (!fg) return;
      var px = parseFloat(getComputedStyle(s).fontSize);
      var large = px >= 18.66 || (s.style.fontWeight === '700' && px >= 14);
      var fix = inkFix(fg, bg, large ? 3 : 4.5);
      if (fix) s.style.color = fix;
    });
  }

  function buildText(o, tip) {
    var t = o.t;
    var ins = t.i || [0, 0, 0, 0];
    var padL = pt2px(ins[0]), padT = pt2px(ins[1]), padR = pt2px(ins[2]), padB = pt2px(ins[3]);
    if (tip) { padL += tip * TIP_L; padR += tip * TIP_R; }  // keep text clear of the arrow points
    var tb = el('div', 'tb anchor-' + (t.a === 'm' ? 'm' : 't'));
    tb.setAttribute('style',
      'left:' + px(o.x) + ';top:' + px(o.y) + ';width:' + px(o.w) + ';height:' + px(o.h) +
      ';padding:' + px(padT) + ' ' + px(padR) + ' ' + px(padB) + ' ' + px(padL));

    var inner = el('div', 'tbx');
    var align = { l: 'left', c: 'center', r: 'right' };
    (t.p || []).forEach(function (p) {
      var runs = p.r || [];
      if (!runs.length) return;   // drop empty paragraph lines (spacer bullets)
      var pe = el('p');
      pe.style.lineHeight = (p.l || 1) * 1.2;
      pe.style.fontSize = '0';   // kill the block strut; run sizes drive the line boxes
      pe.style.textAlign = align[p.a] || 'left';
      if (p.b) pe.style.marginTop = px(p.b * 4 / 3);
      runs.forEach(function (r) {
        var s = el('span');
        s.textContent = r.t;
        s.style.setProperty('--fs', px(pt2px(r.s)));
        s.style.color = r.c || '#17243A';
        if (r.b) s.style.fontWeight = '700';
        if (r.i) s.style.fontStyle = 'italic';
        pe.appendChild(s);
      });
      inner.appendChild(pe);
    });
    tb.appendChild(inner);
    return tb;
  }

  function renderSourceSlide(s) {
    var sl = el('section', 'sl sl-fade');
    sl.setAttribute('data-src', s._code || s.code || '');
    sl.setAttribute('role', 'group');
    sl.setAttribute('aria-label', (s._code ? s._code + ' — ' : '') + (s.title || ''));
    var frag = document.createDocumentFragment();
    var mods = s._mods || {};
    var sh = s.shapes || [];
    sh.forEach(function (o, i) {
      if (o._hide) return;
      frag.appendChild(buildShape(o, mods[i]));
      if (o.t) frag.appendChild(buildText(o, tipOf(o)));
    });
    (s._hdrs || []).forEach(function (h) {
      var sp = el('span', 'hd-ic');
      sp.setAttribute('style',
        'left:' + px(h.x + h.w - h.s - 11) + ';top:' + px(h.y) +
        ';width:' + px(h.s + 2) + ';height:' + px(h.h));
      sp.innerHTML = I.svg(h.icon, h.s, 1.9);
      frag.appendChild(sp);
    });
    sl.appendChild(frag);
    return sl;
  }

  /* ---------- authored slides ---------- */
  function renderCover() {
    var m = D.meta;
    var sl = el('section', 'sl sl-fade cover');
    var tiles = D.chapters.map(function (ch) {
      return '<button class="chapter-tile" data-goto="' + divIndex(ch.id) + '" title="' + esc(ch.title) + '">' +
        '<span class="tile-ic" style="--c:' + ch.color + '">' + I.svg(I.CH[ch.id] || 'layers', 20, 1.9) + '</span>' +
        '<span class="tile-main"><b>' + esc(SHORT[ch.id] || ch.title) + '</b>' +
        '<span>Chuyên đề ' + pad2(ch.num) + ' · ' + esc(ch.session) + '</span></span>' +
        '<span class="tile-count">' + ch.count + '</span></button>';
    }).join('');

    sl.innerHTML =
      '<div class="cover-grid">' +
        '<div class="cover-left">' +
          '<span class="cover-kicker">' + esc(m.program) + '</span>' +
          '<h1><span style="white-space:nowrap">Phát triển <em>năng lực số</em> &amp;</span><br>' +
            '<span style="white-space:nowrap">sư phạm số thích ứng</span></h1>' +
          '<p class="lead">' + esc(m.subtitle) + '</p>' +
          '<div class="teacher">' +
            '<span class="teacher-badge">GV</span>' +
            '<span><small>Giảng viên</small><strong>' + esc(m.instructors.join(' - ')) + '</strong></span>' +
          '</div>' +
          '<div class="cover-meta">' +
            '<span class="cm-i">' + I.svg('calendar', 13, 2) + '3 ngày</span>' +
            '<span class="cm-i">' + I.svg('layers', 13, 2) + '6 chuyên đề</span>' +
            '<span class="cm-i">' + I.svg('presentation', 13, 2) + '132 slide</span>' +
            '<span class="cm-i">' + I.svg('globe', 13, 2) + 'Bản trình chiếu web</span>' +
          '</div>' +
          '<div class="cover-cta">' +
            '<button class="start-btn" data-goto="1">Bắt đầu trình chiếu' +
              '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
            '</button>' +
            '<span class="cover-hint">hoặc dùng <kbd>←</kbd> <kbd>→</kbd></span>' +
          '</div>' +
        '</div>' +
        '<div class="cover-right">' +
          '<p class="rail-label">Sáu chuyên đề</p>' + tiles +
        '</div>' +
      '</div>' +
      '<div class="cover-foot"><span>' + esc(m.program) + '</span>' +
        '<span><b>' + esc(m.instructors.join(' - ')) + '</b> · ' + esc(m.duration) + '</span></div>';
    return sl;
  }

  function renderAgenda() {
    var sl = el('section', 'sl sl-fade agenda');
    var cards = D.chapters.map(function (ch) {
      return '<button class="ag-card" data-goto="' + divIndex(ch.id) + '">' +
        '<span class="ag-num" style="--c:' + ch.color + '">' + pad2(ch.num) + '</span>' +
        '<span class="ag-body">' +
          '<span class="ag-session">' + esc(ch.session) + '</span>' +
          '<b class="ag-title">' + esc(ch.title) + '</b>' +
        '</span>' +
        '<span class="ag-ic" style="--c:' + ch.color + '">' + I.svg(I.CH[ch.id] || 'layers', 17, 1.9) + '</span>' +
        '<span class="ag-right"><b>' + ch.count + '</b> slide' +
          '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        '</span></button>';
    }).join('');

    sl.innerHTML =
      '<div class="agenda-head">' +
        '<div><span class="kicker">Nội dung khóa bồi dưỡng</span>' +
        '<h2>Sáu chuyên đề, ba ngày bồi dưỡng</h2></div>' +
        '<p class="sub">Từ cơ sở pháp lý và khung năng lực số đến kế hoạch hành động cụ thể tại trường THCS.</p>' +
      '</div>' +
      '<div class="agenda-grid">' + cards + '</div>' +
      '<div class="agenda-note"><span><b>Giảng viên:</b> ' + esc(D.meta.instructors.join(' - ')) + '</span>' +
        '<span><b>' + V.length + ' slide</b> trong bản trình chiếu này</span></div>';
    return sl;
  }

  function hexRgb(h) {
    h = h.replace('#', '');
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function lum(h) {
    var c = hexRgb(h).map(function (v) {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function mixHex(a, b, t) {
    var A = hexRgb(a), B = hexRgb(b);
    return '#' + [0, 1, 2].map(function (i) {
      return Math.round(A[i] * (1 - t) + B[i] * t).toString(16).padStart(2, '0');
    }).join('');
  }

  function renderDivider(ch, vi) {
    var sl = el('section', 'sl sl-fade divider');
    sl.style.setProperty('--c', lum(ch.color) > 0.35 ? mixHex(ch.color, '#0B1D33', 0.32) : ch.color);
    sl.innerHTML =
      '<span class="div-num">' + pad2(ch.num) + '</span>' +
      '<span class="div-emb">' + I.svg(I.CH[ch.id] || 'layers', 320, 1.1) + '</span>' +
      '<div class="div-body">' +
        '<span class="div-kicker">' + I.svg(I.CH[ch.id] || 'layers', 15, 2) +
          'Chuyên đề ' + pad2(ch.num) + ' · ' + esc(ch.session) + '</span>' +
        '<h2>' + esc(ch.title) + '</h2>' +
        '<div class="div-meta"><span>' + ch.count + ' slide</span><span class="dot"></span>' +
          '<span>Giảng viên: ' + esc(D.meta.instructors.join(' - ')) + '</span></div>' +
        '<button class="div-hint" data-goto="' + (vi + 1) + '">Nhấn → để bắt đầu chuyên đề</button>' +
      '</div>';
    return sl;
  }

  /* ---------- navigation ---------- */
  function mount(vi) {
    var v = V[vi];
    var node;
    if (v.type === 'cover') node = renderCover();
    else if (v.type === 'agenda') node = renderAgenda();
    else if (v.type === 'div') node = renderDivider(v.ch, vi);
    else node = renderSourceSlide(v.s);

    stage.replaceChildren(node);
    if (v.type === 'slide') inkPass(node);
  }

  function go(vi, opts) {
    opts = opts || {};
    if (!V.length) return;
    vi = Math.max(0, Math.min(V.length - 1, vi | 0));
    if (vi === cur && !opts.force) return;
    cur = vi;
    mount(vi);
    updateChrome();
    if (!opts.fromHash) {
      try { history.replaceState(null, '', '#' + (vi + 1)); } catch (e) { /* file:// */ }
    }
    markMenu();
    pulseIdle();
  }
  function next() { go(cur + 1); }
  function prev() { go(cur - 1); }

  function updateChrome() {
    var v = V[cur];
    var accent = v.ch ? v.ch.color : (v.type === 'cover' ? '#E5A038' : '#1E9E8F');
    document.documentElement.style.setProperty('--accent', accent);
    var num = $('#posNum'), lab = $('#posCh');
    var pct = V.length > 1 ? (cur / (V.length - 1)) * 100 : 0;
    $('#progressBar').style.width = pct + '%';

    if (v.type === 'cover') { num.textContent = 'Bìa'; lab.textContent = 'Bắt đầu'; }
    else if (v.type === 'agenda') { num.textContent = 'Nội dung'; lab.textContent = V.length + ' slide'; }
    else if (v.type === 'div') { num.textContent = v.ch.id; lab.textContent = v.ch.count + ' slide'; }
    else {
      num.textContent = pad2(v.s.n) + ' / ' + v.ch.count;
      lab.textContent = v.ch.id + ' · ' + v.ch.session.split('·').pop().trim();
    }
    $('#prevBtn').disabled = cur === 0;
    $('#nextBtn').disabled = cur === V.length - 1;
    document.title = (v.type === 'slide' ? (v.s._code) + ' · ' + v.s.title : (v.type === 'div' ? v.ch.title : D.meta.title)) + ' — THCS Nghệ An 2026';
  }

  /* ---------- idle dock ---------- */
  function pulseIdle() {
    document.body.classList.remove('idle');
    clearTimeout(idleTimer);
    if (menuOpen || helpOpen) return;
    idleTimer = setTimeout(function () { document.body.classList.add('idle'); }, 3200);
  }

  /* ---------- menu ---------- */
  function buildMenu() {
    var list = $('#menuList');
    var html = '';
    D.chapters.forEach(function (ch) {
      html += '<div class="msec" data-ch="' + ch.id + '">' +
        '<div class="msec-head" style="--c:' + ch.color + '"><span class="msec-ic">' +
          I.svg(I.CH[ch.id] || 'layers', 14, 2) + '</span><b>Chuyên đề ' + ch.num + '</b><span>' + esc(ch.session) + '</span></div>';
      D.slides.filter(function (s) { return s.ch === ch.id; })
        .sort(function (a, b) { return a.n - b.n; })
        .forEach(function (s) {
          var vi = -1;
          for (var i = 0; i < V.length; i++) { if (V[i].type === 'slide' && V[i].s === s) { vi = i; break; } }
          html += '<button class="mrow" data-goto="' + vi + '" data-vi="' + vi + '" data-key="' + esc(norm(s.title + ' ' + s._code + ' ' + ch.title)) + '">' +
            '<span class="mno">' + pad2(s.n) + '</span>' +
            '<span class="mt">' + esc(s.title) + '</span></button>';
        });
      html += '</div>';
    });
    list.innerHTML = html;
    $('#menuCount').textContent = V.length + ' slide';
  }

  function markMenu() {
    var rows = $('#menuList').querySelectorAll('.mrow.on');
    for (var i = 0; i < rows.length; i++) rows[i].classList.remove('on');
    var v = V[cur];
    if (v && v.type === 'slide') {
      var row = $('#menuList .mrow[data-vi="' + cur + '"]');
      if (row) {
        row.classList.add('on');
        if (menuOpen) row.scrollIntoView({ block: 'nearest' });
      }
    }
  }

  function openMenu() {
    if (menuOpen) return;
    menuOpen = true;
    $('#menu').hidden = false;
    $('#scrim').hidden = false;
    document.body.classList.remove('idle');
    clearTimeout(idleTimer);
    markMenu();
    var row = $('#menuList .mrow.on');
    if (row) row.scrollIntoView({ block: 'center' });
    setTimeout(function () { $('#search').focus(); }, 60);
  }
  function closeMenu() {
    menuOpen = false;
    $('#menu').hidden = true;
    $('#scrim').hidden = true;
    $('#search').blur();
    $('#search').value = '';
    filterMenu('');
    pulseIdle();
  }

  function filterMenu(q) {
    var key = norm(q.trim());
    var rows = $('#menuList').querySelectorAll('.mrow');
    var secs = $('#menuList').querySelectorAll('.msec');
    var shown = 0;
    for (var i = 0; i < rows.length; i++) {
      var hit = !key || rows[i].dataset.key.indexOf(key) >= 0;
      rows[i].style.display = hit ? '' : 'none';
      if (hit) shown++;
    }
    for (var j = 0; j < secs.length; j++) {
      var any = secs[j].querySelector('.mrow:not([style*="display: none"])');
      secs[j].style.display = any || !key ? '' : 'none';
    }
    var empty = $('#menuList .mempty');
    if (!shown && key) {
      if (!empty) {
        empty = el('div', 'mempty');
        $('#menuList').appendChild(empty);
      }
      empty.textContent = 'Không tìm thấy slide phù hợp cho “' + q.trim() + '”.';
    } else if (empty) empty.remove();
  }

  /* ---------- help ---------- */
  function openHelp() {
    if (helpOpen) return;
    helpOpen = true;
    $('#help').hidden = false;
    document.body.classList.remove('idle');
    clearTimeout(idleTimer);
  }
  function closeHelp() {
    helpOpen = false;
    $('#help').hidden = true;
    pulseIdle();
  }

  /* ---------- fullscreen ---------- */
  function toggleFull() {
    var d = document;
    if (!d.fullscreenElement && !d.webkitFullscreenElement) {
      var r = d.documentElement;
      (r.requestFullscreen || r.webkitRequestFullscreen || function () {}).call(r);
    } else {
      (d.exitFullscreen || d.webkitExitFullscreen || function () {}).call(d);
    }
  }

  /* ---------- scale ---------- */
  function resize() {
    var vw = window.innerWidth, vh = window.innerHeight;
    var padX = vw < 720 ? 10 : 44;
    var padTop = 24, padBot = vw < 720 ? 88 : 104;
    var s = Math.min((vw - padX * 2) / 1280, (vh - padTop - padBot) / 720);
    s = Math.max(0.18, Math.min(s, 2.4));
    scale = s;
    stage.style.setProperty('--scale', s.toFixed(4));
  }

  /* ---------- events ---------- */
  function bind() {
    $('#prevBtn').addEventListener('click', prev);
    $('#nextBtn').addEventListener('click', next);
    $('#menuBtn').addEventListener('click', function () { menuOpen ? closeMenu() : openMenu(); });
    $('#menuClose').addEventListener('click', closeMenu);
    $('#scrim').addEventListener('click', function () { closeMenu(); closeHelp(); });
    $('#fsBtn').addEventListener('click', toggleFull);
    $('#helpBtn').addEventListener('click', function () { helpOpen ? closeHelp() : openHelp(); });
    $('#helpClose').addEventListener('click', closeHelp);
    $('#search').addEventListener('input', function (e) { filterMenu(e.target.value); });

    stage.addEventListener('click', function (e) {
      var g = e.target.closest('[data-goto]');
      if (g) { go(parseInt(g.dataset.goto, 10)); return; }
      var d = e.target.closest('.divider');
      if (d) next();
    });

    $('#menuList').addEventListener('click', function (e) {
      var row = e.target.closest('.mrow');
      if (!row) return;
      go(parseInt(row.dataset.goto, 10));
      closeMenu();
    });

    document.addEventListener('keydown', function (e) {
      var tag = (e.target.tagName || '').toLowerCase();
      var typing = tag === 'input' || tag === 'textarea';

      if (e.key === 'Escape') {
        if (helpOpen) { closeHelp(); e.preventDefault(); return; }
        if (menuOpen) { closeMenu(); e.preventDefault(); return; }
        if (typing) { e.target.blur(); return; }
      }
      if (typing) return;

      switch (e.key) {
        case 'ArrowRight': case 'ArrowDown': case 'PageDown': case ' ': case 'Enter':
          if (!(menuOpen && e.key === ' ')) next();
          e.preventDefault(); break;
        case 'ArrowLeft': case 'ArrowUp': case 'PageUp':
          prev(); e.preventDefault(); break;
        case 'Home': go(0); e.preventDefault(); break;
        case 'End': go(V.length - 1); e.preventDefault(); break;
        case 'f': case 'F': toggleFull(); e.preventDefault(); break;
        case 'm': case 'M': menuOpen ? closeMenu() : openMenu(); e.preventDefault(); break;
        case '/': openMenu(); e.preventDefault(); break;
        case '?': helpOpen ? closeHelp() : openHelp(); e.preventDefault(); break;
      }
    });

    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', function () { setTimeout(resize, 160); });

    // swipe
    var sx = null, sy = null, st = 0;
    var wrap = $('#stagewrap');
    wrap.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (e.target.closest('#dock, #menu, #help, button, a')) return;
      sx = e.clientX; sy = e.clientY; st = Date.now();
    });
    wrap.addEventListener('pointerup', function (e) {
      if (sx == null) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      sx = null;
      if (Date.now() - st > 700) return;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        dx < 0 ? next() : prev();
      }
    });
    wrap.addEventListener('pointercancel', function () { sx = null; });

    // hash deep links
    window.addEventListener('hashchange', function () {
      var n = parseInt((location.hash || '').replace('#', ''), 10);
      if (!isNaN(n)) go(n - 1, { fromHash: true });
    });

    // wake dock
    ['mousemove', 'pointerdown', 'touchstart', 'keydown'].forEach(function (ev) {
      window.addEventListener(ev, function () {
        if (!menuOpen && !helpOpen) pulseIdle();
      }, { passive: true });
    });

    document.addEventListener('fullscreenchange', function () { setTimeout(resize, 120); });

  }

  /* ---------- boot ---------- */
  function boot() {
    if (!D || !D.slides || !D.slides.length) {
      stage.innerHTML = '<div style="padding:60px;font-family:sans-serif;color:#333">Không tải được dữ liệu slide (assets/deck.js).</div>';
      return;
    }
    buildDeck();
    buildMenu();
    resize();
    bind();

    var n = parseInt((location.hash || '').replace('#', ''), 10);
    go(isNaN(n) ? 0 : n - 1, { fromHash: true, force: true });
    pulseIdle();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

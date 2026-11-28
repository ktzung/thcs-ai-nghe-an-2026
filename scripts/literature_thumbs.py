"""Sinh ảnh bìa SVG 900x650 cho 60 tài nguyên Ngữ văn (thuần tất định, không phụ thuộc thư viện)."""
import hashlib
import html
import textwrap

E = lambda s: html.escape(str(s), quote=True)
INK = "#153553"
MUTE = "#a9b8c2"
GOLD = "#ac8135"
PAPER = "#fbf8f2"
ACCENT = {"LIT": "#153553", "REA": "#943554", "WRI": "#08766d", "VIE": "#ac8135", "SPE": "#2e6b8f",
          "MED": "#7a3b2e", "GAM": "#4b6b3a", "ASS": "#5a4b81", "PED": "#14666b", "PRO": "#8a6d3b"}
FAMILY = {
    "network": "map", "argument": "map", "symbols": "map", "space": "map", "branch": "map",
    "detective": "map", "escape": "map", "quest": "map", "clue-hunt": "map", "stations": "map",
    "metaphor-game": "map", "psychology": "line", "timeline": "line", "trailer": "line",
    "comic": "strip", "storyboard": "strip", "slides": "strip", "magazine": "strip",
    "museum": "strip", "exhibition": "strip", "book": "pages", "portfolio": "pages",
    "lesson": "pages", "plan": "pages", "project": "pages", "event": "pages",
    "annotation": "pages", "writing": "pages", "outline": "pages", "revision": "pages",
    "style": "pages", "word-repair": "pages", "syntax": "pages", "lexical": "pages",
    "questions": "tiles", "cards": "tiles", "matching": "tiles", "worksheet": "tiles",
    "rubric": "tiles", "matrix": "tiles", "exit": "tiles", "feedback": "tiles",
    "dashboard": "chart", "report": "chart", "infographic": "chart",
    "podcast": "wave", "dialogue": "wave", "talkshow": "wave",
    "debate": "versus", "trial": "versus", "comparison": "versus", "transform": "versus",
    "rhetoric": "versus",
}
X, Y, W, H = 372, 240, 470, 330


def _seed(text):
    return int(hashlib.sha1(text.encode()).hexdigest(), 16)


def _scene(fam, accent, h):
    def p(i):
        return ((h >> (3 * i)) % 97) / 97

    out = '<rect x="%d" y="%d" width="%d" height="%d" rx="6" fill="#f2eee2" stroke="%s" stroke-width="2"/>' % (X, Y, W, H, MUTE)
    if fam == "map":
        pts = [(X + 56 + int(p(i) * (W - 112)), Y + 52 + int(p(i + 9) * (H - 104))) for i in range(6)]
        for i in range(6):
            x1, y1 = pts[i]
            x2, y2 = pts[(i + 1) % 6]
            x3, y3 = pts[(i + 3) % 6]
            out += '<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="%s" stroke-width="3"/>' % (x1, y1, x2, y2, MUTE)
            out += '<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="%s" stroke-width="2" stroke-dasharray="10 8"/>' % (x1, y1, x3, y3, accent)
        for i, (x, y) in enumerate(pts):
            out += '<circle cx="%d" cy="%d" r="%d" fill="%s" stroke="%s" stroke-width="3"/>' % (
                x, y, 18 if i == h % 6 else 11, accent if i % 2 else PAPER, INK)
    elif fam == "line":
        mid = Y + H // 2
        out += '<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="%s" stroke-width="3"/>' % (X + 34, mid, X + W - 34, mid, GOLD)
        n = 4 + h % 3
        for i in range(n):
            x = X + 56 + int(i * (W - 112) / (n - 1))
            up = 1 if i % 2 else -1
            box_y = mid + (46 * up if up > 0 else -80)
            out += '<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="%s" stroke-width="2"/>' % (x, mid, x, mid + 34 * up, MUTE)
            out += '<circle cx="%d" cy="%d" r="10" fill="%s"/>' % (x, mid, accent)
            out += '<rect x="%d" y="%d" width="92" height="34" rx="4" fill="%s" stroke="%s" stroke-width="2"/>' % (x - 46, box_y, PAPER, accent)
    elif fam == "strip":
        n = 3 + h % 2
        w = (W - 46 * (n + 1)) // n
        for i in range(n):
            x = X + 46 + i * (w + 46)
            top = Y + 54 + int(p(i + 4) * 40)
            out += '<rect x="%d" y="%d" width="%d" height="%d" rx="5" fill="%s" stroke="%s" stroke-width="2.5"/>' % (x, top, w, H - 108 - int(p(i + 4) * 40), PAPER, INK)
            out += '<rect x="%d" y="%d" width="%d" height="10" rx="5" fill="%s" opacity="0.85"/>' % (x + 12, top + w // 3, w - 24, accent)
            for k in range(3):
                out += '<rect x="%d" y="%d" width="%d" height="7" rx="3.5" fill="%s"/>' % (x + 12, top + w // 3 + 26 + k * 16, (w - 24) * (85 - k * 14) // 100, MUTE)
            if i < n - 1:
                out += '<path d="M%d %d h22 m-8 -7 l8 7 l-8 7" stroke="%s" stroke-width="3" fill="none"/>' % (x + w + 6, top + 40, GOLD)
    elif fam == "pages":
        for i in range(3):
            x = X + 44 + i * 30
            y = Y + 44 + i * 26
            out += '<rect x="%d" y="%d" width="%d" height="%d" rx="4" fill="%s" stroke="%s" stroke-width="2.5"/>' % (x, y, W - 120, H - 96, PAPER, MUTE if i < 2 else INK)
        x = X + 104
        out += '<rect x="%d" y="%d" width="%d" height="%d" rx="4" fill="%s" stroke="%s" stroke-width="3"/>' % (x, Y + 96, W - 120, H - 96, PAPER, accent)
        out += '<rect x="%d" y="%d" width="%d" height="34" fill="%s" opacity="0.16"/>' % (x, Y + 96, W - 120, accent)
        for k in range(6):
            out += '<rect x="%d" y="%d" width="%d" height="7" rx="3.5" fill="%s"/>' % (x + 18, Y + 158 + k * 22, (W - 156) * (92 - k * 9) // 100, MUTE)
        out += '<circle cx="%d" cy="%d" r="13" fill="%s"/>' % (x + W - 138, Y + 113, GOLD)
    elif fam == "tiles":
        cols, rows = 3, 2
        w, hh = (W - 88 - (cols - 1) * 16) // cols, (H - 96 - (rows - 1) * 16) // rows
        for i in range(cols * rows):
            cx = X + 44 + (i % cols) * (w + 16)
            cy = Y + 48 + (i // cols) * (hh + 16)
            hit = i == h % 6
            out += '<rect x="%d" y="%d" width="%d" height="%d" rx="5" fill="%s" stroke="%s" stroke-width="2.5"/>' % (
                cx, cy, w, hh, accent if hit else PAPER, INK if hit else MUTE)
            for k in range(2):
                out += '<rect x="%d" y="%d" width="%d" height="7" rx="3.5" fill="%s"/>' % (cx + 13, cy + hh - 44 + k * 16, (w - 26) * (80 - k * 20) // 100, PAPER if hit else MUTE)
    elif fam == "chart":
        base = Y + H - 56
        out += '<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="%s" stroke-width="2.5"/><line x1="%d" y1="%d" x2="%d" y2="%d" stroke="%s" stroke-width="2.5"/>' % (
            X + 44, base, X + W - 44, base, INK, X + 44, Y + 52, X + 44, base, MUTE)
        n = 5
        w = (W - 120) // n
        peaks = []
        for i in range(n):
            cx = X + 66 + i * (w + 12)
            ht = 40 + int(p(i + 2) * (H - 150))
            out += '<rect x="%d" y="%d" width="%d" height="%d" rx="3" fill="%s" opacity="%s"/>' % (cx, base - ht, w - 8, ht, accent, "0.9" if i == h % n else "0.45")
            peaks.append((cx + (w - 8) // 2, base - ht - 12))
        out += '<polyline points="%s" fill="none" stroke="%s" stroke-width="3"/>' % (" ".join("%d,%d" % q for q in peaks), GOLD)
        for i in range(3):
            out += '<rect x="%d" y="%d" width="14" height="14" rx="3" fill="%s"/>' % (X + 66 + i * 108, Y + 26, [accent, GOLD, MUTE][i])
    elif fam == "wave":
        mid = Y + H // 2
        n = 22
        for i in range(n):
            x = X + 40 + i * ((W - 80) // n)
            amp = 12 + int(abs(((h >> (i % 11)) % 61)) * 1.7)
            out += '<rect x="%d" y="%d" width="9" height="%d" rx="4.5" fill="%s" opacity="%s"/>' % (
                x, mid - (amp + 26) // 2, amp + 26, accent if i % 3 else GOLD, "0.95" if i % 4 else "0.45")
        out += '<path d="M%d %d h120 a16 16 0 0 1 16 16 v34 a16 16 0 0 1 -16 16 h-120 l-22 20 v-20 h-14 a16 16 0 0 1 -16 -16 v-34 a16 16 0 0 1 16 -16 z" fill="%s" stroke="%s" stroke-width="2.5"/>' % (
            X + 96, Y + 22, PAPER, INK)
        out += '<path d="M%d %d h108 a16 16 0 0 1 16 16 v28 a16 16 0 0 1 -16 16 h-108 l20 18 v-18 h-14 a16 16 0 0 1 -16 -16 v-28 a16 16 0 0 1 16 -16 z" fill="%s" stroke="%s" stroke-width="2.5"/>' % (
            X + W - 130, Y + H - 92, PAPER, accent)
    else:  # versus / mac dinh
        col = (W - 108) // 2
        for i, cx in enumerate((X + 44, X + 44 + col + 20)):
            out += '<rect x="%d" y="%d" width="%d" height="%d" rx="5" fill="%s" stroke="%s" stroke-width="2.5"/>' % (
                cx, Y + 58, col, H - 116, PAPER, accent if i else INK)
            for k in range(4):
                out += '<rect x="%d" y="%d" width="%d" height="8" rx="4" fill="%s"/>' % (cx + 16, Y + 92 + k * 30, (col - 32) * (94 - k * 12) // 100, MUTE)
        out += '<path d="M%d %d h%d m-16 -9 l16 9 l-16 9 M%d %d h%d m-16 -9 l16 9 l-16 9" stroke="%s" stroke-width="3" fill="none"/>' % (
            X + col + 34, Y + 120, 40, X + col + 34, Y + H - 120, 40, GOLD)
    return out


def svg_thumb(r):
    code = r["id"][:3]
    accent = ACCENT[code]
    h = _seed(r["id"])
    fam = FAMILY.get(r["showcase"]["type"], "tiles")
    lines = textwrap.wrap(r["title"], 34)[:3] or [r["id"]]
    body = "".join('<tspan x="64" dy="%d">%s</tspan>' % (40 if i else 0, E(t)) for i, t in enumerate(lines))
    sub = textwrap.shorten(r["work"], 52, placeholder="…")
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 650" width="900" height="650" role="img" '
            'aria-label="%s"><rect width="900" height="650" fill="%s"/><rect width="900" height="9" fill="%s"/>'
            '<rect x="0" y="9" width="900" height="150" fill="%s" opacity="0.07"/>'
            '<g font-family="Be Vietnam Pro, Segoe UI, system-ui, sans-serif">'
            '<text x="64" y="76" font-size="16" letter-spacing="3.6" fill="%s">%s &#183; %s</text>'
            '<text x="64" y="128" font-size="31" font-family="Georgia, Be Vietnam Pro, serif" fill="%s">%s</text>'
            '<text x="64" y="%d" font-size="18" fill="#526575">%s</text>'
            '<text x="64" y="608" font-size="15" letter-spacing="2.4" fill="#7c8b96">%s &#183; Khối %s</text>'
            '</g>%s</svg>') % (
        E(r["title"]), PAPER, accent, accent, accent, E(code), E(r["categoryTitle"].upper()), INK, body,
        128 + 40 * len(lines) + 30, E(sub), E(r["difficulty"]).upper(), "-".join(str(g) for g in r["gradeLevels"]),
        _scene(fam, accent, h))

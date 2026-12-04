#!/usr/bin/env python3
"""Synchronize clear top navigation and role-distinct wayfinding across docs/ without breaking layout."""
import re
from pathlib import Path
from upgrade_ui import header

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"


def detect_prefix_and_active(rel_posix):
    depth = rel_posix.count("/")
    prefix = "../" * depth
    if rel_posix == "index.html":
        return prefix, ""
    if rel_posix.startswith("khoa-hoc"):
        return prefix, "course"
    if rel_posix.startswith("studio/"):
        return prefix, "studio"
    if rel_posix.startswith("truc-quan/"):
        return prefix, "visual"
    if rel_posix.startswith("mon-hoc/"):
        return prefix, "subjects"
    if rel_posix in ("hoc-lieu.html", "prompts.html"):
        return prefix, "resources"
    if rel_posix.startswith("khao-sat"):
        return prefix, "survey"
    if rel_posix.startswith("de-thi/"):
        return prefix, "exam"
    return prefix, ""


def sync_headers():
    updated = 0
    for p in DOCS.rglob("*.html"):
        rel = p.relative_to(DOCS).as_posix()
        if rel.startswith(("versions/", "resources/")):
            continue
        s = p.read_text(encoding="utf-8")
        if '<header class="app-header">' not in s:
            continue
        prefix, active = detect_prefix_and_active(rel)
        new_hdr = header(prefix, active)
        ns = re.sub(r'<a class="skip".*?</header>', lambda _: new_hdr, s, count=1, flags=re.S)
        if ns != s:
            p.write_text(ns, encoding="utf-8")
            updated += 1
    print("Headers synced:", updated)


def update_wayfinding():
    # 1. Homepage: add 4-card wayfinding strip right after the hero section & bump ui.css cache-buster
    p = DOCS / "index.html"
    s = p.read_text(encoding="utf-8")
    s = re.sub(r'assets/ui\.css(?:\?v=[^"]+)?', 'assets/ui.css?v=ux-20261204', s)
    marker = "WAYFINDING"
    s = re.sub(r"<!--" + marker + r":START-->.*?<!--" + marker + r":END-->", "", s, flags=re.S)
    strip = f'''<!--{marker}:START--><section class="wayfinding-strip wrap" aria-label="Bản đồ nhanh theo nhu cầu"><div class="wayfinding-head"><h2>Bạn đang tìm gì? Chọn đúng khu vực trong 1 chạm</h2><p>Mỗi khu vực phục vụ một mục tiêu rõ ràng, không trùng lặp.</p></div><div class="wayfinding-grid"><a class="wf-card" href="khoa-hoc.html"><span class="wf-tag">1 · Chương trình tập huấn</span><b>Khóa học &amp; Bài giảng</b><small>6 chuyên đề bồi dưỡng, slide trình chiếu và lộ trình 3 ngày.</small></a><a class="wf-card" href="studio/"><span class="wf-tag">2 · Học liệu tương tác + AI</span><b>Studio 13 môn &amp; STEM</b><small>124 mô phỏng, trò chơi, rubric kèm Master Prompt &amp; Prompt Builder.</small></a><a class="wf-card" href="truc-quan/"><span class="wf-tag">3 · Mô hình SVG đa cấp</span><b>Không gian trực quan</b><small>25 mô hình thao tác đổi 1 biến (Mầm non → THPT) &amp; so sánh A/B.</small></a><a class="wf-card" href="mon-hoc/"><span class="wf-tag">4 · Hồ sơ dạy học truyền thống</span><b>Mẫu Word, PPT &amp; Đề thi</b><small>Giáo án Word, Slide 12 trang, Đề kiểm tra theo từng môn học.</small></a></div></section><!--{marker}:END-->'''
    s = s.replace("</section>", "</section>" + strip, 1)
    p.write_text(s, encoding="utf-8")

    # 2. Clarify mon-hoc/index.html role & bump ui.css
    mp = DOCS / "mon-hoc/index.html"
    ms = mp.read_text(encoding="utf-8")
    ms = re.sub(r'assets/ui\.css(?:\?v=[^"]+)?', 'assets/ui.css?v=ux-20261204', ms)
    ms = ms.replace(
        "<p class=\"eyebrow\">13 MÔN · 78 BỘ CÔNG VIỆC</p><h1>Chọn môn.<br>Bắt tay vào việc.</h1><p>Giáo án, bài giảng, trò chơi, kiểm tra, phản hồi và sáng kiến — mỗi bộ đi cùng mẫu hoàn chỉnh, Master Prompt và hướng dẫn.</p>",
        "<p class=\"eyebrow\">HỒ SƠ &amp; MẪU DẠY HỌC (WORD · POWERPOINT · PDF)</p><h1>Mẫu giáo án, bài giảng<br>và đề kiểm tra theo môn.</h1><p>Khu vực này tập trung bộ hồ sơ giảng dạy chỉnh sửa được cho 13 môn. Nếu cần học liệu tương tác web &amp; Prompt AI, hãy mở <b>Studio 13 môn</b> hoặc <b>Không gian trực quan</b>.</p><div class=\"role-pills\"><a href=\"../studio/\">Mở Studio 13 môn (124 sản phẩm)</a><a href=\"../truc-quan/\">Mở Không gian trực quan (25 mẫu)</a><a href=\"../hoc-lieu.html\">Xem Sổ tay &amp; 36 Prompt liên môn</a></div>",
    )
    mp.write_text(ms, encoding="utf-8")

    # 3. Clarify hoc-lieu.html role (focus on Course Documents & 36 Prompts; remove redundant inline demo)
    hp = DOCS / "hoc-lieu.html"
    hs = hp.read_text(encoding="utf-8")
    hs = re.sub(r'assets/ui\.css(?:\?v=[^"]+)?', 'assets/ui.css?v=ux-20261204', hs)
    hs = hs.replace(
        "<p class=\"breadcrumb\"><a href=\"index.html\">Trang chủ</a> / Kho tài nguyên</p><p class=\"eyebrow\">TÌM · XEM · TẢI · CHỈNH SỬA</p><h1>Tài nguyên cho<br>công việc đang làm.</h1><p>Tìm học liệu khóa học, mở kho prompt liên môn hoặc chọn bộ mẫu riêng của môn thầy cô dạy.</p>",
        "<p class=\"breadcrumb\"><a href=\"index.html\">Trang chủ</a> / Tài liệu &amp; Prompt</p><p class=\"eyebrow\">SỔ TAY · VĂN BẢN · 36 PROMPT LIÊN MÔN</p><h1>Tài liệu khóa học<br>&amp; Kho Master Prompt.</h1><p>Khu vực tra cứu văn bản, sổ tay bồi dưỡng, phiếu thực hành và 36 Master Prompt liên môn. Các sản phẩm tương tác nằm ở <b>Studio 13 môn</b> và <b>Trực quan</b>.</p>",
    )
    # Remove redundant "Học liệu để mở thử" demo section from hoc-lieu.html since /truc-quan/ is dedicated to it
    hs = re.sub(r'<section class="section wrap" id="trai-nghiem">.*?</section>', '', hs, flags=re.S)
    hs = hs.replace('<a href="#san-pham" data-library-mode="examples">Trải nghiệm mẫu</a>', '<a href="studio/">Studio 13 môn</a><a href="truc-quan/">Trực quan</a>')
    hp.write_text(hs, encoding="utf-8")


if __name__ == "__main__":
    sync_headers()
    update_wayfinding()

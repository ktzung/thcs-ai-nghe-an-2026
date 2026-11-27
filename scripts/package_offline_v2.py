"""Build the complete, public course package without changing the online portal.

Preparation: python scripts/package_offline_v2.py --mode preliminary --stage-only
Final build, after the survey and website are ready:
    python scripts/package_offline_v2.py --mode final \\
      --slide-source-v5 ../THCS_AI_PEDAGOGY_UPGRADED_V5/02_PRESENTATIONS/Ban_QR_Dau_Cuoi_Khao_sat_V2 \\
      --slide-source-training ../THCS_AI_PEDAGOGY_TRAINING/02_PRESENTATIONS/Ban_QR_Dau_Cuoi_Khao_sat_V2

Outputs are isolated under .build/offline-v2/<mode>. No Git, network, or release
operations are performed. The original v1.0.0 builder and archive are untouched.
"""
from __future__ import annotations

import argparse
from collections import Counter
from datetime import datetime, timezone
import hashlib
import html
from html.parser import HTMLParser
import io
import json
from pathlib import Path, PurePosixPath
import posixpath
import re
import shutil
from urllib.parse import unquote, urlsplit, urlunsplit
import zipfile
import xml.etree.ElementTree as ET

from pypdf import PdfReader


ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"
BUILD = ROOT / ".build/offline-v2"
PACKAGE = "Hoc_lieu_THCS_AI_Nghe_An_2026_Offline_QR_Dau_Cuoi"
FULL_V5 = "Bai_giang_Tong_hop_V5_QR_Khao_sat_Hoc_lieu"
FULL_TRAINING = "Bai_giang_Tong_hop_QR_Khao_sat_Hoc_lieu"
V5_SOURCE = ROOT.parent / "THCS_AI_PEDAGOGY_UPGRADED_V5/02_PRESENTATIONS/Ban_QR_Dau_Cuoi"
TRAINING_SOURCE = ROOT.parent / "THCS_AI_PEDAGOGY_TRAINING/02_PRESENTATIONS/Ban_QR_Dau_Cuoi"
TRAINING_DEST = "resources/training/Ban_QR_Dau_Cuoi"
COUNTS_V5 = [20, 24, 32, 36, 27, 19]
COUNTS_TRAINING = [24, 24, 26, 24, 24, 22]
RELEASE_PREFIX = "https://github.com/ktzung/thcs-ai-nghe-an-2026/releases/download/"
LATEST_PREFIX = "https://github.com/ktzung/thcs-ai-nghe-an-2026/releases/latest/download/"
RELEASE_PREFIXES = (RELEASE_PREFIX, LATEST_PREFIX)
FORM = "https://khao-sat-ai-thcs-nghe-an-2026.hieu-ta-chi-7423.chatgpt.site"
SITE = "https://ktzung.github.io/thcs-ai-nghe-an-2026/"
DENIED_PARTS = {".git", ".build", "node_modules", "05_SOURCE", "__pycache__"}
DENIED_NAMES = {".DS_Store", "credentials.json", "secrets.json", "submissions.json", "learner_records.json", "learner_records.csv"}
TEXT_SUFFIXES = {".html", ".css", ".js", ".md", ".txt", ".json", ".csv", ".xml", ".svg", ".py", ".vtt"}
SECRET = re.compile(
    rb"gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{30,}|"
    rb"AKIA[0-9A-Z]{16}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|"
    rb"sk-(?:proj-)?[A-Za-z0-9_-]{32,}|/Users/[^/\s]+/|[A-Za-z]:\\Users\\"
)
GLOBALS = re.compile(r"window\.([A-Z_]+)\s*=\s*(.+);\s*$", re.M)
ATTR = re.compile(r"(\b(?:href|src|poster)\s*=\s*)([\"'])(.*?)\2", re.I | re.S)
QUOTED = re.compile(r'"(?:\\.|[^"\\])*"|\'(?:\\.|[^\'\\])*\'')
CSS_URL = re.compile(r"url\(\s*([\"']?)([^\)\"']+)\1\s*\)")
REMOTE_ASSET = re.compile(r"https://github\.com/ktzung/thcs-ai-nghe-an-2026/releases/(?:download/[^/]+|latest/download)/[^\s<>\"'\)]+")


def digest(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def read_globals(path: Path) -> dict:
    result = {}
    for match in GLOBALS.finditer(path.read_text()):
        try:
            result[match[1]] = json.loads(match[2])
        except json.JSONDecodeError:
            continue
    return result


def chapter_stem(number: int) -> str:
    return f"CD{number:02d}_QR_Khao_sat_Hoc_lieu"


class Builder:
    def __init__(self, mode: str, stage_only: bool, source_v5: Path = V5_SOURCE, source_training: Path = TRAINING_SOURCE, standalone: str | None = None):
        self.mode = mode
        self.stage_only = stage_only
        self.output = BUILD / mode
        self.stage = self.output / PACKAGE
        self.sources: dict[Path, str] = {}
        self.rewrites = Counter()
        self.v5_source = source_v5.resolve()
        self.training_source = source_training.resolve()
        self.v5_suffix = self.source_suffix(self.v5_source, FULL_V5)
        self.training_suffix = self.source_suffix(self.training_source, FULL_TRAINING)
        self.full_v5 = FULL_V5 + self.v5_suffix
        self.full_training = FULL_TRAINING + self.training_suffix
        self.standalone = standalone or ("Slide_mo_dau_QR_v2" if (DOCS / "resources/slides/Slide_mo_dau_QR_v2.pptx").exists() else "Slide_mo_dau_QR")
        if mode == "final" and (self.v5_suffix != "_v2" or self.training_suffix != "_v2" or not self.standalone.endswith("_v2")):
            raise ValueError("Final package requires the survey V2 slide sources and standalone QR_v2; wait for the website/survey ready handoff")
        for suffix in (".pptx", ".pdf"):
            if not (DOCS / "resources/slides" / (self.standalone + suffix)).is_file():
                raise FileNotFoundError("Missing standalone survey slide " + self.standalone + suffix)
        self.slides = read_globals(DOCS / "data/slides.js")["COURSE_SLIDES"]
        if len(self.slides) != 169:
            raise ValueError("Expected the current 169-slide V5 portal")
        self.modules = read_globals(DOCS / "data/catalog.js")["COURSE_MODULES"]
        self.aliases: dict[str, tuple[str, dict[int, int]]] = {}
        self.make_aliases()

    @staticmethod
    def source_suffix(source: Path, full: str) -> str:
        suffix = "_v2" if (source / (full + "_v2.pptx")).is_file() else ""
        for stem in [full] + [chapter_stem(i) for i in range(1, 7)]:
            for ext in (".pptx", ".pdf"):
                if not (source / (stem + suffix + ext)).is_file():
                    raise FileNotFoundError("Incomplete slide source: " + str(source / (stem + suffix + ext)))
        return suffix

    def chapter(self, number: int, training: bool = False) -> str:
        return chapter_stem(number) + (self.training_suffix if training else self.v5_suffix)

    def source(self, path: Path) -> bytes:
        data = path.read_bytes()
        self.sources[path] = digest(data)
        return data

    def make_aliases(self):
        full = f"resources/slides/{self.full_v5}"
        for stem, selected in [
            ("Bai_giang_Tong_hop_Nang_cap_V5", [s for s in self.slides if not s["id"].endswith(("-QR", "-WEB"))]),
            ("Bai_giang_Tong_hop_Nang_cap_V5_Co_QR", [s for s in self.slides if not s["id"].endswith("-WEB") and (not s["id"].endswith("-QR") or s["id"] == "MD-QR")]),
            ("Bai_giang_Tong_hop_V5_QR_6CD", [s for s in self.slides if not s["id"].endswith("-WEB")]),
            (FULL_V5, self.slides),
            (FULL_V5 + "_v2", self.slides),
        ]:
            pages = {i: s["page"] for i, s in enumerate(selected, 1)}
            for suffix in (".pdf", ".pptx"):
                self.aliases[stem + suffix] = (full + suffix, pages)
        for i, total in enumerate(COUNTS_V5, 1):
            mod = f"CD{i:02d}"
            selected = [s for s in self.slides if s["module"] == mod]
            if len(selected) != total or selected[0]["id"] != mod + "-QR" or selected[-1]["id"] != mod + "-WEB":
                raise ValueError("Unexpected chapter sequence: " + mod)
            for stem, chosen in [
                (mod, [s for s in selected if not s["id"].endswith(("-QR", "-WEB"))]),
                (mod + "_Co_QR", [s for s in selected if not s["id"].endswith("-WEB")]),
                (chapter_stem(i), selected),
                (chapter_stem(i) + "_v2", selected),
            ]:
                pages = {j: s["chapterPage"] for j, s in enumerate(chosen, 1)}
                for suffix in (".pdf", ".pptx"):
                    self.aliases[stem + suffix] = (f"resources/slides/{self.chapter(i)}{suffix}", pages)
        for suffix in (".pdf", ".pptx"):
            for stem in (FULL_TRAINING, FULL_TRAINING + "_v2"):
                self.aliases[stem + suffix] = (f"{TRAINING_DEST}/{self.full_training}{suffix}", {})
            for stem in ("Slide_mo_dau_QR", "Slide_mo_dau_QR_v2", self.standalone):
                self.aliases[stem + suffix] = ("resources/slides/" + self.standalone + suffix, {})

    def rewrite_url(self, value: str, parent: str = ".", directories: bool = True) -> str:
        parsed = urlsplit(value)
        remote = value.startswith(RELEASE_PREFIXES)
        if parsed.scheme or parsed.netloc:
            if not remote:
                return value
            name = unquote(posixpath.basename(parsed.path))
            if name.lower().endswith(".zip"):
                section = "training" if "TRAINING" in name.upper() else ("v5" if "Bo_6_" in name else "tat-ca")
                target = "NGOAI_TUYEN.html"
                self.rewrites["release_zip_to_index"] += 1
                return posixpath.relpath(target, parent) + "#" + section
            if name not in self.aliases:
                raise ValueError("Unmapped public release asset: " + name)
            target, page_map = self.aliases[name]
            self.rewrites["release_slide_to_local"] += 1
        else:
            if not parsed.path or value.startswith(("#", "data:", "javascript:", "mailto:", "tel:")):
                return value
            path = unquote(parsed.path)
            if path.startswith("/"):
                prefix = "/thcs-ai-nghe-an-2026/"
                if not path.startswith(prefix):
                    return value
                path = path[len(prefix):]
                target = posixpath.normpath(path)
            else:
                target = posixpath.normpath(posixpath.join(parent, path))
            page_map = {}
            if target.startswith("resources/slides/") and posixpath.basename(target) in self.aliases:
                target, page_map = self.aliases[posixpath.basename(target)]
            if directories and (path.endswith("/") or path in (".", "..")):
                target = posixpath.join(target, "index.html")
        fragment = parsed.fragment
        page = re.fullmatch(r"page=(\d+)", fragment)
        if page and page_map:
            old_page = int(page[1])
            if old_page not in page_map:
                raise ValueError("Invalid PDF page in " + value)
            fragment = "page=" + str(page_map[old_page])
        result = urlunsplit(("", "", posixpath.relpath(target, parent), parsed.query, fragment))
        if result != value:
            self.rewrites["local_url_or_page"] += 1
        return result

    def transform_data(self, obj):
        if isinstance(obj, str):
            if obj.startswith(RELEASE_PREFIXES) or obj.startswith("resources/slides/"):
                return self.rewrite_url(obj, directories=False)
            return obj
        if isinstance(obj, list):
            return [self.transform_data(item) for item in obj]
        if isinstance(obj, dict):
            result = {key: self.transform_data(value) for key, value in obj.items()}
            if str(result.get("href", "")).startswith("NGOAI_TUYEN.html"):
                result["label"] = str(result.get("label", "Mục lục")).replace("ZIP", "Mục lục")
                if "bytes" in result:
                    result["bytes"] = 0
            return result
        return obj

    def rewrite_text(self, text: str, rel: str) -> str:
        suffix = PurePosixPath(rel).suffix
        parent = posixpath.dirname(rel) or "."
        if suffix == ".html":
            def attribute(match):
                value = self.rewrite_url(html.unescape(match[3]), parent)
                return match[1] + match[2] + html.escape(value, quote=True) + match[2]
            text = ATTR.sub(attribute, text)
            # These links now open a local index, not a nested archive.
            def label(match):
                opening, section = match[1], match[2]
                labels = {"v5": "Mở bộ V5 · PowerPoint/PDF", "training": "Mở bản TRAINING · PowerPoint/PDF", "tat-ca": "Đang dùng gói ngoại tuyến · Mở mục lục"}
                return opening + labels[section] + "</a>"
            text = re.sub(r'(<a\b[^>]*href=["\'][^"\']*NGOAI_TUYEN\.html#(v5|training|tat-ca)["\'][^>]*>).*?</a>', label, text, flags=re.S)
            if rel == "resources/review/index.html":
                by_id = {s["id"]: s["page"] for s in self.slides}
                def article(match):
                    block, ident = match[0], match[1]
                    if ident in by_id:
                        block = re.sub(r"(<h2[^>]*>[^<]*?Trang )\d+", lambda m: m[1] + str(by_id[ident]), block, count=1)
                    return block
                text = re.sub(r'<article\b[^>]*id="([^"]+)"[^>]*>.*?</article>', article, text, flags=re.S)
                text = re.sub(r'(<a[^>]+href="[^\"]+\.pdf#page=(\d+)"[^>]*>Mở trang )\d+', lambda m: m[1] + m[2], text)
            if rel in {"index.html", "prompts.html", "khao-sat.html", "khao-sat-ngoai-tuyen.html"}:
                text = text.replace("<main", self.notice() + "<main", 1)
        elif suffix == ".js":
            def global_data(match):
                try:
                    obj = json.loads(match[2])
                except json.JSONDecodeError:
                    return match[0]
                return "window." + match[1] + " = " + json.dumps(self.transform_data(obj), ensure_ascii=False) + ";"
            text = GLOBALS.sub(global_data, text)
            def quoted(match):
                literal = match[0]
                value = literal[1:-1]
                if value.startswith(RELEASE_PREFIXES) or value.startswith("resources/slides/"):
                    changed = self.rewrite_url(value, directories=False)
                    if changed != value:
                        return json.dumps(changed, ensure_ascii=False)
                return literal
            text = QUOTED.sub(quoted, text)
        elif suffix == ".css":
            text = CSS_URL.sub(lambda m: "url(" + m[1] + self.rewrite_url(m[2].strip(), parent) + m[1] + ")", text)
        else:
            text = REMOTE_ASSET.sub(lambda m: self.rewrite_url(m[0], parent), text)
        return text

    @staticmethod
    def notice() -> str:
        return ('<aside style="padding:16px 5%;background:#edf5ef;border-bottom:1px solid #bdd3c5;font:14px/1.7 sans-serif;color:#173f32">'
                '<strong>Đang dùng gói học liệu ngoại tuyến.</strong> <a href="NGOAI_TUYEN.html">Mở mục lục và hướng dẫn</a> · '
                '<a href="resources/training/index.html">Bản TRAINING tham khảo</a>. '
                'Form lưu câu trả lời trên máy chủ cần có mạng. '
                '<a href="khao-sat-ngoai-tuyen.html">Phiếu ngoại tuyến</a> cho tải kết quả để chủ động nộp, không tự gửi.</aside>')

    def write(self, rel: str, data: bytes | str):
        target = self.stage / rel
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(data.encode() if isinstance(data, str) else data)

    def table(self, training: bool, parent: str = ".") -> str:
        counts = COUNTS_TRAINING if training else COUNTS_V5
        folder = TRAINING_DEST if training else "resources/slides"
        full = self.full_training if training else self.full_v5
        rows = [(full, "Bài giảng tổng hợp", 145 if training else 169)] + [
            (self.chapter(i, training), f"CD{i:02d} · {self.modules[i-1]['title']}", count)
            for i, count in enumerate(counts, 1)
        ]
        result = '<div class="table-wrap"><table><thead><tr><th>Bài giảng</th><th>Trang</th><th>Tệp chỉnh sửa</th><th>Bản đọc</th></tr></thead><tbody>'
        for stem, title, pages in rows:
            pptx = posixpath.relpath(f"{folder}/{stem}.pptx", parent)
            pdf = posixpath.relpath(f"{folder}/{stem}.pdf", parent)
            result += f'<tr><td>{html.escape(title)}</td><td>{pages}</td><td><a href="{pptx}">PowerPoint</a></td><td><a href="{pdf}">PDF</a></td></tr>'
        return result + "</tbody></table></div>"

    def page(self, title: str, body: str, parent: str = ".") -> str:
        home = posixpath.relpath("index.html", parent)
        font = posixpath.relpath("assets/fonts/BeVietnamPro-Regular.ttf", parent)
        return (f'<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{html.escape(title)}</title>'
                f'<style>@font-face{{font-family:VN;src:url("{font}")}}*{{box-sizing:border-box}}body{{font:16px/1.8 VN,Arial,sans-serif;color:#173f32;margin:0;background:#f5f5ef}}main{{max-width:1100px;margin:auto;padding:40px 22px}}h1{{font-size:clamp(28px,5vw,46px);line-height:1.2}}h2{{margin-top:42px}}a{{color:#075f63;overflow-wrap:anywhere}}.card{{background:white;border:1px solid #d6ded4;border-radius:12px;padding:22px;margin:20px 0}}.table-wrap{{overflow-x:auto}}table{{border-collapse:collapse;width:100%;min-width:540px}}td,th{{text-align:left;padding:12px;border-bottom:1px solid #dce1d8}}th{{background:#edf4ee}}nav{{display:flex;gap:18px;flex-wrap:wrap}}.note{{padding:18px;background:#e8f2e8;border-left:4px solid #28715d}}code{{overflow-wrap:anywhere}}</style>'
                f'<body><main><nav><a href="{home}">Mở website ngoại tuyến</a><a href="{posixpath.relpath("NGOAI_TUYEN.html", parent)}">Mục lục gói</a></nav><h1>{html.escape(title)}</h1>{body}</main></body></html>')

    def write_indexes(self):
        intro = ('<p id="tat-ca">Giải nén toàn bộ gói, mở <strong>BAT_DAU.html</strong> bằng trình duyệt. '
                 'Giữ cấu trúc thư mục để slide, font, âm thanh, video và sản phẩm nhúng tải đúng.</p>'
                 '<div class="note"><strong>Hai cách khảo sát khác nhau.</strong> '
                 f'<a href="{FORM}">Form trực tuyến</a> cần mạng để lưu câu trả lời trên máy chủ. '
                 '<a href="khao-sat-ngoai-tuyen.html">Phiếu ngoại tuyến</a> chạy trên thiết bị; tải tệp kết quả và chủ động nộp theo hướng dẫn. Không tự gửi dữ liệu. '
                 'QR khảo sát và QR website học liệu trong slide mở các địa chỉ trực tuyến, cần có mạng.</div>'
                 '<nav><a href="#v5">Bài giảng V5</a><a href="#training">TRAINING tham khảo</a><a href="#thuc-hanh">Prompt và sản phẩm</a></nav>')
        body = intro + '<section id="v5"><h2>Bộ V5 · QR đầu và cuối</h2><p>7 cặp PowerPoint/PDF. Mỗi chuyên đề có QR khảo sát ở đầu và QR website học liệu ở cuối.</p>' + self.table(False) + '</section>'
        body += '<section id="training"><h2>TRAINING · Bản tham khảo</h2><p>Bộ tham khảo riêng, giữ cách tổ chức ban đầu; không thay thế bộ V5. Có 7 cặp PowerPoint/PDF và QR đầu/cuối.</p>' + self.table(True) + '<p><a href="resources/training/index.html">Mở mục lục TRAINING riêng</a></p></section>'
        body += ('<section id="thuc-hanh"><h2>Học liệu thực hành đầy đủ</h2><div class="card"><ul>'
                 '<li><a href="prompts.html">36 Master Prompt trong 12 kho</a>, bản mẫu và sản phẩm minh họa của 12 bộ.</li>'
                 '<li><a href="index.html#hoc-lieu">Sổ tay, giáo trình, Word, Excel, công cụ đánh giá và dữ liệu minh họa</a>.</li>'
                 '<li><a href="index.html#trai-nghiem">5 sản phẩm nhúng</a>; video, âm thanh, sách lật và trò chơi chạy bằng tệp cục bộ.</li>'
                 f'<li><a href="resources/slides/{self.standalone}.pptx">Slide QR khảo sát riêng · PowerPoint</a> và <a href="resources/slides/{self.standalone}.pdf">PDF</a>.</li>'
                 '<li>Ảnh QR: <a href="assets/qr-khao-sat.png">Khảo sát PNG</a>, <a href="assets/qr-khao-sat.svg">SVG</a>; '
                 '<a href="assets/qr-hoc-lieu.png">Học liệu PNG</a>, <a href="assets/qr-hoc-lieu.svg">SVG</a>.</li>'
                 '</ul></div><p>PowerPoint, Word, Excel và PDF cần ứng dụng phù hợp. Các dịch vụ AI bên ngoài và khu vực quản lý dữ liệu cần mạng/quyền truy cập. '
                 'Ảnh, dữ liệu và ví dụ mô phỏng cần được giáo viên thẩm định trước khi dùng. '
                 '<a href="resources/GHI_CHU_HOC_LIEU.txt">Đọc nguồn và ghi chú học liệu</a>.</p></section>')
        self.write("NGOAI_TUYEN.html", self.page("Học liệu ngoại tuyến đầy đủ · Nghệ An 2026", body))
        self.write("resources/training/index.html", self.page("TRAINING · Bài giảng tham khảo", '<p>Bộ tham khảo có QR khảo sát đầu và QR website học liệu cuối mỗi chuyên đề. Có thể mở mọi tệp dưới đây khi không có mạng; các địa chỉ QR cần mạng.</p>' + self.table(True, "resources/training"), "resources/training"))
        self.write("DOC_TOI_TRUOC.txt", "Giải nén toàn bộ gói rồi mở BAT_DAU.html bằng trình duyệt.\nMở NGOAI_TUYEN.html để xem 7 cặp V5 và 7 cặp TRAINING tham khảo, hướng dẫn và các học liệu khác.\nKhông cần cài máy chủ. Giữ cấu trúc thư mục khi sao chép.\nForm trực tuyến và các địa chỉ QR cần mạng. Phiếu ngoại tuyến chỉ lưu trên thiết bị: tải kết quả và chủ động nộp; không tự gửi.\nDữ liệu minh họa không phải hồ sơ học sinh. Không nhập thông tin nhận diện học sinh.\nCác tệp PowerPoint, Word, Excel, PDF cần ứng dụng phù hợp. Đọc resources/GHI_CHU_HOC_LIEU.txt.\n")

    def collect(self):
        self.output.mkdir(parents=True, exist_ok=True)
        if self.stage.exists():
            shutil.rmtree(self.stage)
        self.stage.mkdir()
        keep_slides = {self.full_v5 + suffix for suffix in (".pptx", ".pdf")} | {self.chapter(i) + suffix for i in range(1, 7) for suffix in (".pptx", ".pdf")} | {self.standalone + suffix for suffix in (".pptx", ".pdf")}
        keep_previews = {s["image"] for s in self.slides}
        for path in sorted(DOCS.rglob("*")):
            if not path.is_file():
                continue
            rel = path.relative_to(DOCS)
            if any(p in DENIED_PARTS for p in rel.parts) or path.name in DENIED_NAMES or path.name.startswith(".env") or path.suffix.lower() in {".zip", ".key", ".pem", ".p12"}:
                continue
            if rel.parent == Path("resources/slides") and path.name not in keep_slides:
                continue
            if rel.parent == Path("resources/slide-previews") and rel.as_posix() not in keep_previews:
                continue
            data = self.source(path)
            if path.suffix.lower() in TEXT_SUFFIXES:
                data = self.rewrite_text(data.decode(), rel.as_posix()).encode()
            self.write(rel.as_posix(), data)
        for source, folder, full, training in [(self.v5_source, "resources/slides", self.full_v5, False), (self.training_source, TRAINING_DEST, self.full_training, True)]:
            for stem in [full] + [self.chapter(i, training) for i in range(1, 7)]:
                for suffix in (".pptx", ".pdf"):
                    self.write(folder + "/" + stem + suffix, self.source(source / (stem + suffix)))
        self.write_indexes()
        self.write("BAT_DAU.html", (self.stage / "index.html").read_bytes())

    def audit(self) -> dict:
        broken = []
        checked = []
        remote_pptx = []
        def link(value: str, parent: str, origin: str):
            parsed = urlsplit(html.unescape(value))
            if parsed.scheme or parsed.netloc or not parsed.path:
                return
            dest = posixpath.normpath(posixpath.join(parent, unquote(parsed.path)))
            target = self.stage / dest
            if dest.startswith("../") or not target.exists() or not target.is_file():
                broken.append({"source": origin, "href": value, "target": dest})
            else:
                checked.append({"source": origin, "href": value, "target": dest})
        class Links(HTMLParser):
            def handle_starttag(parser, tag, attrs):
                for key, value in attrs:
                    if key in {"href", "src", "poster"} and value:
                        link(value, parser.parent, parser.origin)
        for path in sorted(self.stage.rglob("*")):
            if not path.is_file():
                continue
            rel = path.relative_to(self.stage).as_posix()
            data = path.read_bytes()
            if path.suffix.lower() in TEXT_SUFFIXES:
                if SECRET.search(data):
                    raise ValueError("Credential or machine path detected in " + rel)
                text = data.decode()
                remote_pptx += [(rel, u) for u in REMOTE_ASSET.findall(text) if ".pptx" in u.lower() or ".zip" in u.lower()]
                parent = posixpath.dirname(rel) or "."
                if path.suffix == ".html":
                    parser = Links()
                    parser.parent, parser.origin = parent, rel
                    parser.feed(text)
                elif path.suffix == ".css":
                    for match in CSS_URL.finditer(text):
                        link(match[2].strip(), parent, rel)
                elif path.suffix == ".js":
                    for match in QUOTED.finditer(text):
                        value = match[0][1:-1]
                        if value.startswith(("resources/", "assets/")) and re.search(r"\.[a-zA-Z0-9]{2,5}(?:[?#].*)?$", value):
                            link(value, ".", rel)
            if path.suffix.lower() in {".pptx", ".docx", ".xlsx"}:
                with zipfile.ZipFile(io.BytesIO(data)) as z:
                    for name in z.namelist():
                        if name.endswith((".xml", ".rels")) and SECRET.search(z.read(name)):
                            raise ValueError("Credential or machine path in Office file " + rel)
        if broken or remote_pptx:
            details = {"broken": broken, "remote_release_files": remote_pptx}
            (self.output / "audit-failed.json").write_text(json.dumps(details, ensure_ascii=False, indent=2) + "\n")
            raise ValueError("Offline link audit failed; see audit-failed.json")
        pdf_pages = {}
        pptx_pages = {}
        for folder, full, counts, total, training in [("resources/slides", self.full_v5, COUNTS_V5, 169, False), (TRAINING_DEST, self.full_training, COUNTS_TRAINING, 145, True)]:
            for stem, pages in [(full, total)] + [(self.chapter(i, training), pages) for i, pages in enumerate(counts, 1)]:
                file = self.stage / folder / (stem + ".pdf")
                actual = len(PdfReader(file).pages)
                if actual != pages:
                    raise ValueError("PDF page count mismatch: " + file.name)
                pdf_pages[folder + "/" + file.name] = actual
                pptx = file.with_suffix(".pptx")
                with zipfile.ZipFile(pptx) as z:
                    tree = ET.fromstring(z.read("ppt/presentation.xml"))
                    actual = len(tree.findall("{http://schemas.openxmlformats.org/presentationml/2006/main}sldIdLst/{http://schemas.openxmlformats.org/presentationml/2006/main}sldId"))
                if actual != pages:
                    raise ValueError("PowerPoint page count mismatch: " + pptx.name)
                pptx_pages[folder + "/" + pptx.name] = actual
        slides = read_globals(self.stage / "data/slides.js")["COURSE_SLIDES"]
        if len(slides) != 169 or len({s["image"] for s in slides}) != 169:
            raise ValueError("Expected 169 distinct previews")
        for s in slides:
            if not (self.stage / s["image"]).is_file() or not (self.stage / s["fullPdf"]).is_file():
                raise ValueError("Missing slide preview/PDF: " + s["id"])
        if len(list((self.stage / "resources/master-prompts/02_PRODUCTS").glob("K[0-9][0-9]"))) != 12:
            raise ValueError("Expected all 12 product sets")
        library = read_globals(self.stage / "data/library.js")["COURSE_LIBRARY"]
        if len(library["groups"]) != 12 or len(library["prompts"]) != 36:
            raise ValueError("Expected all 36 Master Prompts across 12 banks")
        for source, sha in self.sources.items():
            if digest(source.read_bytes()) != sha:
                raise ValueError("Input changed during packaging; rerun after website is ready: " + source.name)
        result = {"passed": True, "mode": self.mode, "internal_links": len(checked), "broken": [], "remote_release_files": [], "pdf_pages": pdf_pages, "pptx_pages": pptx_pages, "previews": 169, "master_prompts": 36, "prompt_banks": 12, "product_sets": 12, "sources_stable": True, "source_build_folders": False, "nested_zip": False}
        (self.output / "audit.json").write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n")
        return result

    def build(self):
        self.collect()
        audit = self.audit()
        files = []
        for path in sorted(self.stage.rglob("*")):
            if path.is_file():
                data = path.read_bytes()
                files.append({"file": path.relative_to(self.stage).as_posix(), "bytes": len(data), "sha256": digest(data)})
        survey_hashes = {name: digest((self.stage / name).read_bytes()) for name in ["data/survey.js", "assets/survey.js", "khao-sat-ngoai-tuyen.html"]}
        manifest = {"package": PACKAGE, "mode": self.mode, "built_at": datetime.now(timezone.utc).isoformat(), "release": "v1.1.0", "preview_count": 169, "v5_pairs": 7, "training_pairs": 7, "slide_variant": {"V5": self.v5_suffix or "original", "TRAINING": self.training_suffix or "original", "standalone": self.standalone}, "survey_hashes": survey_hashes, "rewrite_counts": dict(self.rewrites), "files": files}
        self.write("MANIFEST.json", json.dumps(manifest, ensure_ascii=False, indent=2) + "\n")
        self.write("SHA256SUMS.txt", "".join(item["sha256"] + "  " + item["file"] + "\n" for item in files))
        archive = self.output / (PACKAGE + ".zip")
        if not self.stage_only:
            with zipfile.ZipFile(archive, "w", zipfile.ZIP_DEFLATED, compresslevel=6) as z:
                for path in sorted(self.stage.rglob("*")):
                    if path.is_file():
                        info = zipfile.ZipInfo(PACKAGE + "/" + path.relative_to(self.stage).as_posix(), (2026, 1, 1, 0, 0, 0))
                        info.compress_type = zipfile.ZIP_DEFLATED
                        info.external_attr = 0o100644 << 16
                        z.writestr(info, path.read_bytes())
            with zipfile.ZipFile(archive) as z:
                if z.testzip() is not None:
                    raise ValueError("ZIP CRC verification failed")
                manifest["archive"] = {"file": archive.name, "bytes": archive.stat().st_size, "sha256": digest(archive.read_bytes()), "entries": len(z.namelist())}
        (self.output / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n")
        summary = {"mode": self.mode, "stage": str(self.stage), "files": len(files), "internal_links_checked": audit["internal_links"], "previews": 169, "v5_pairs": 7, "training_pairs": 7, "audit": "passed", "archive": manifest.get("archive"), "survey_hashes": survey_hashes}
        print(json.dumps(summary, ensure_ascii=False, indent=2))


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--mode", choices=["preliminary", "final"], default="preliminary", help="Use final only after the updated survey and website are ready")
    parser.add_argument("--stage-only", action="store_true", help="Prepare and audit the portable folder without creating a ZIP")
    parser.add_argument("--slide-source-v5", type=Path, default=V5_SOURCE, help="Folder containing all 7 V5 PowerPoint/PDF pairs; detects _v2 filenames")
    parser.add_argument("--slide-source-training", type=Path, default=TRAINING_SOURCE, help="Folder containing all 7 TRAINING PowerPoint/PDF pairs; detects _v2 filenames")
    parser.add_argument("--standalone-qr", help="Stem of the standalone survey QR PowerPoint/PDF in docs/resources/slides")
    args = parser.parse_args()
    Builder(args.mode, args.stage_only, args.slide_source_v5, args.slide_source_training, args.standalone_qr).build()


if __name__ == "__main__":
    main()

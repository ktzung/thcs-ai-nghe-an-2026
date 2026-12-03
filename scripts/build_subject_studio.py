#!/usr/bin/env python3
"""Build the static subject studios. All links work under a project subpath."""
import html, json, zipfile
from pathlib import Path
from subject_content import SUBJECTS

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'docs/mon-hoc'
BASE = 'https://ktzung.github.io/thcs-ai-nghe-an-2026/'
E = lambda s: html.escape(str(s), quote=True)

def artwork(s):
    a=s['accent']; dark='#153553'; light=s['soft']
    scenes={
      'math': '<path d="M65 270H425M85 290V45"/><path d="M85 235L400 95" stroke="#1454a0" stroke-width="5"/><path d="M85 195L400 155" stroke="#087b72" stroke-width="5"/><circle cx="211" cy="179" r="10" fill="#e3b968"/><path d="M211 179V270M85 179H211" stroke-dasharray="5 6"/><text x="238" y="65">C = phí đầu + giá/km × x</text><text x="244" y="207">Cùng giá tại 6 km</text><text x="365" y="300">km</text><text x="100" y="45">nghìn đồng</text>',
      'literature': '<path d="M45 64Q140 30 240 65Q340 30 435 64V280Q335 250 240 282Q140 250 45 280Z" fill="white"/><path d="M240 65V282"/><path d="M70 105H210M70 131H200M70 157H217M70 183H190M265 105H405M265 131H410M265 157H390M265 183H403" opacity=".35"/><path d="M68 154H215" stroke="#e3b968" stroke-width="12" opacity=".65"/><path d="M290 184L334 230L408 235" stroke="#943554"/><text x="269" y="260">Chi tiết → cách hiểu</text><text x="70" y="233">“Chiếc ghế vẫn ở đó.”</text>',
      'english': '<rect x="30" y="54" width="325" height="75" rx="22" fill="white"/><path d="M75 129L60 150L109 129" fill="white"/><text x="52" y="88">Shall we meet at the café?</text><rect x="130" y="162" width="320" height="75" rx="22" fill="#d5eee7"/><path d="M402 237L420 258L373 237" fill="#d5eee7"/><text x="155" y="204">What time works for you?</text><text x="52" y="291">Hỏi rõ · đề nghị · xác nhận</text>',
      'science': '<path d="M80 170V75H195M285 75H410V265H80V205" stroke-width="5"/><path d="M195 58H285V92H195Z" fill="white" stroke-width="3"/><path d="M61 170H99M68 205H92" stroke-width="5"/><circle cx="410" cy="174" r="28" fill="white"/><text x="398" y="181">A</text><text x="210" y="138">R = 20 Ω</text><text x="105" y="200">U = 6 V</text><text x="175" y="300">Dự đoán → đo → giải thích</text>',
      'history': '<rect x="55" y="35" width="365" height="260" rx="5" fill="white"/><text x="82" y="75">HỒ SƠ CHIẾN DỊCH · 1427</text><path d="M110 100V254" stroke-width="3"/>'+''.join(f'<circle cx="110" cy="{y}" r="7" fill="{a}"/><text x="134" y="{y+6}">{t}</text>' for y,t in [(112,'08.10 · Viện binh tiến vào'),(156,'10.10 · Chi Lăng'),(200,'15.10 · Cần Trạm'),(244,'03.11 · Kết thúc chiến dịch')]),
      'geography': '<path d="M25 212L120 80L210 193L280 110L460 227V300H25Z" fill="#c5e4d8"/><path d="M80 210Q170 175 233 235T440 280" stroke="#3f97c6" stroke-width="25"/><path d="M290 212V151H330V212M340 218V135H375V225" fill="white"/><path d="M50 58Q75 25 106 52Q140 15 174 54Q213 48 213 78H53Z" fill="white"/><path d="M82 98L70 130M123 98L111 130M163 98L151 130" stroke="#3f97c6" stroke-width="4"/><text x="259" y="69">Mưa → thấm / chảy tràn</text><text x="45" y="324">Lưu vực minh họa · không phải bản đồ địa lí</text>',
      'computing': ''.join(f'<rect x="{55+x*43}" y="{34+y*43}" width="38" height="38" rx="4" fill="{dark if (x,y) in [(2,0),(2,1),(2,2),(4,3),(4,4),(1,4)] else "white"}" stroke="none"/>' for y in range(6) for x in range(8))+'<path d="M74 53V182H203V268H375" stroke="#168b85" stroke-width="9" stroke-linecap="round"/><circle cx="74" cy="53" r="10" fill="#e3b968"/><circle cx="375" cy="268" r="10" fill="#e3b968"/><text x="56" y="329">Hàng đợi · ô cha · đường ít bước</text>',
      'technology': '<path d="M35 260H450M45 220H440M45 220L110 105L175 220L240 105L305 220L370 105L435 220M110 105H370M110 105V220M240 105V220M370 105V220" stroke-width="5"/><path d="M48 222V283M434 222V283" stroke-width="12"/><path d="M195 45H284V85H195Z" fill="#e3b968"/><text x="209" y="73">THỬ TẢI</text><text x="120" y="323">Yêu cầu · dữ liệu · đánh đổi</text>',
      'civics': '<rect x="50" y="38" width="230" height="258" rx="18" fill="white"/><rect x="70" y="66" width="190" height="115" rx="6" fill="#e4d6ed"/><circle cx="165" cy="101" r="18"/><path d="M120 163Q165 110 210 163"/><path d="M75 210H248M75 237H204M75 264H178" opacity=".4"/><circle cx="352" cy="159" r="61" fill="white"/><text x="331" y="183" font-size="62">?</text><text x="294" y="262">Ai bị tác động?</text><text x="292" y="293">Làm gì tiếp theo?</text>',
      'music': ''.join(f'<rect x="{25+x*27}" y="{60+y*58}" width="22" height="43" rx="4" fill="{a if (x+y*3)%5==0 or (y==2 and x%2==0) else "white"}" stroke="none"/>' for y in range(3) for x in range(16))+'<path d="M40 264Q60 216 80 264T120 264T160 264T200 264T240 264T280 264T320 264T360 264T400 264" stroke="#65448c" stroke-width="3"/><text x="25" y="38">1 e &amp; a</text><text x="133" y="38">2 e &amp; a</text><text x="241" y="38">3 e &amp; a</text><text x="349" y="38">4 e &amp; a</text><text x="360" y="324">4/4</text>',
      'art': '<rect x="30" y="45" width="210" height="265" fill="#b63c39" transform="rotate(-5 130 170)"/><rect x="214" y="22" width="210" height="280" fill="#153553" transform="rotate(6 320 160)"/><path d="M122 113Q40 215 122 247Q205 215 122 113Z" fill="#ffd98c" stroke="none"/><path d="M321 87Q239 190 321 220Q403 190 321 87Z" fill="#bde7f4" stroke="none"/><text x="54" y="93" fill="white">GIỮ NGUỒN NƯỚC</text><text x="250" y="268" fill="white">MỖI GIỌT ĐỀU QUÝ</text>',
      'physical': '<rect x="40" y="30" width="400" height="274" fill="#dcefe3"/><path d="M40 167H440M40 111H128V224H40M40 68Q244 167 40 266M40 137H60V197H40"/><circle cx="246" cy="125" r="20" fill="#246a4e"/><circle cx="294" cy="241" r="20" fill="#246a4e"/><circle cx="172" cy="173" r="20" fill="#b75c3a"/><circle cx="264" cy="113" r="9" fill="#e3b968"/><path d="M279 222L210 256L125 246" stroke-dasharray="7 6" stroke-width="3"/><text x="69" y="336">Đọc vị trí · di chuyển · phối hợp</text>',
      'experience': '<rect x="30" y="40" width="422" height="245" rx="9" fill="white"/><path d="M170 40V285M311 40V285" opacity=".3"/><text x="55" y="75">CẦN LÀM</text><text x="188" y="75">ĐANG LÀM</text><text x="333" y="75">ĐÃ XONG</text><rect x="48" y="103" width="104" height="67" fill="#ffe0b4"/><rect x="188" y="103" width="104" height="92" fill="#d2e5f5"/><rect x="329" y="103" width="104" height="67" fill="#cce8d6"/><text x="59" y="133">Chọn cây</text><text x="198" y="133">Thiết kế</text><text x="198" y="159">góc xanh</text><text x="339" y="133">Khảo sát</text><path d="M58 200H145M58 225H132M199 225H287" opacity=".35"/><text x="80" y="327">Nguồn lực · trách nhiệm · minh chứng</text>'
    }
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 355" role="img" aria-labelledby="title"><title id="title">{E(s["product"])}</title><rect width="480" height="355" rx="24" fill="{light}"/><g stroke="{dark}" fill="none" stroke-width="2" stroke-linejoin="round">{scenes[s["mode"]]}</g><style>text{{font:16px sans-serif;fill:{dark};stroke:none}}text[fill="white"]{{fill:white}}</style></svg>'

def prompt(s):
    return f'''VAI TRÒ
Bạn hỗ trợ giáo viên THCS thiết kế học liệu {s['name']}. Giáo viên quyết định mục tiêu và thẩm định trước khi sử dụng.

NHIỆM VỤ
Phát triển biến thể của sản phẩm “{s['product']}”.
Bối cảnh mẫu: {s['challenge']}
Khối/lớp tham khảo: {s['level']}; thời lượng: {s['minutes']} phút. Đây là mục tiêu minh họa, cần đối chiếu chương trình và bài đang dạy.

DỮ KIỆN TÔI SẼ CUNG CẤP
[Khối lớp, bài học, yêu cầu cần đạt đã đối chiếu, điều học sinh đã biết, thiết bị, nguồn ngữ liệu được phép sử dụng, nhu cầu hỗ trợ]. Nếu thiếu dữ kiện then chốt, hãy hỏi; không tự bịa nguồn hoặc số liệu.

ĐẦU RA CẦN CÓ
1. Nhiệm vụ buộc học sinh suy nghĩ và minh chứng quan sát được.
2. Sản phẩm tương tác hoàn chỉnh bằng HTML/CSS/JS tự chứa khi phù hợp, có nhãn điều khiển, bàn phím, bố cục điện thoại và không cần API.
3. Ngữ liệu/dữ liệu mẫu được gắn nhãn, lời giải hoặc mẫu phản hồi để giáo viên kiểm tra độc lập.
4. Ba ca thử gồm ca thông thường, ca biên và ca dễ hiểu sai, ghi kết quả mong đợi.
5. Kịch bản tổ chức lớp, phiếu học tập, tiêu chí đánh giá theo hành vi, phân hóa và bản giấy.

RÀNG BUỘC RIÊNG
{s['constraint']}
Học sinh dự đoán, thao tác, giải thích và sửa sản phẩm; AI không làm thay toàn bộ tư duy. Không thu dữ liệu nhận diện. Không gọi dịch vụ hoặc cài theo dõi ngầm.

NGHIỆM THU
{s['check']}
Phân biệt điều đã kiểm tra với điều cần giáo viên kiểm chứng. Không tuyên bố hiệu quả học tập khi chưa đo.
'''

def kit(s):
    lines=[f'# {s["name"]} · {s["product"]}', '', s['lead'], '', f'{s["level"]} · {s["minutes"]} phút · Khối lớp chỉ là gợi ý, cần đối chiếu bài dạy.', '', '## Nhiệm vụ', s['challenge'], '', '## Mục tiêu minh họa']
    lines += ['- '+v for v in s['goals']]
    for label,key in [('Tổ chức','steps'),('Phiếu học tập','worksheet'),('Câu hỏi gợi mở','questions'),('Tiêu chí quan sát','criteria')]:
        lines += ['', '## '+label]
        lines += ['- '+(' — '.join(v) if isinstance(v,tuple) else v) for v in s[key]]
    for label,key in [('Tham chiếu cho giáo viên','expected'),('Ngộ nhận cần xử lý','misconception'),('Hỗ trợ','support'),('Mở rộng','stretch'),('Phương án giấy','offline'),('Thẩm định','check')]: lines+=['','## '+label,s[key]]
    lines+=['','## Nguồn tham khảo']+['- '+t+': '+u for t,u in s['sources']]
    lines+=['','Ngữ liệu và hình tự biên soạn; dữ liệu giả định được ghi rõ. Không có dữ liệu học sinh thật. Các điều khiển chạy theo quy tắc, không gọi mô hình AI.', '', '## Master Prompt', prompt(s)]
    return '\n'.join(lines)

def head(title,desc,prefix,path):
    return f'''<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{E(title)} · Xưởng học liệu THCS</title><meta name="description" content="{E(desc)}"><meta name="theme-color" content="#153553"><meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}"><meta property="og:type" content="website"><meta property="og:image" content="{BASE}assets/social-cover.jpg"><link rel="canonical" href="{BASE}mon-hoc/{path}"><link rel="icon" href="{prefix}../assets/favicon.svg"><link rel="stylesheet" href="{prefix}assets/studio.css"><script defer src="{prefix}assets/data.js"></script><script defer src="{prefix}assets/studio.js"></script></head>'''

def header(is_hub=False):
    return f'''<a class="skip" href="#main">Đến nội dung chính</a><header class="sh-header"><a class="sh-brand" href="{BASE}"><span class="brand-glyph" aria-hidden="true">S</span><span>Sư phạm số THCS<small>Nghệ An · 2026</small></span></a><nav aria-label="Điều hướng"><a href="{'index.html' if is_hub else '../index.html'}" {'aria-current="page"' if is_hub else ''}>Xưởng theo môn</a><a href="{BASE}prompts.html">Master Prompt</a><a href="{BASE}#xem-slide">Bài giảng</a></nav></header>'''

def footer():
    return f'''<footer class="sh-footer"><p><b>Sư phạm số THCS · Nghệ An 2026</b><br>Học sinh quan sát, thử, giải thích và tự sửa. Giáo viên giữ quyền phán đoán chuyên môn.</p><p>Không đăng nhập, không gửi bài lên máy chủ. Nội dung nhập chỉ được giữ trong trình duyệt này nếu thiết bị cho phép; có thể tải hoặc xóa bản nháp.<br><a href="{BASE}">Về website học liệu</a></p></footer>'''

def build():
    (OUT/'assets').mkdir(parents=True,exist_ok=True)
    for s in SUBJECTS:
        d=OUT/s['slug'];d.mkdir(exist_ok=True)
        (OUT/'assets'/f'{s["slug"]}.svg').write_text(artwork(s))
        (d/'master-prompt.txt').write_text(prompt(s))
        (d/'bo-day-hoc.md').write_text(kit(s))
        (d/'phieu-hoc-tap.md').write_text('# '+s['product']+'\n\n'+s['challenge']+'\n\n'+'\n\n'.join(f'## Nhiệm vụ {i+1}\n{q}\n\nBài làm: …\n\nBằng chứng: …' for i,q in enumerate(s['worksheet']))+'\n\n## Tự kiểm tra\n'+'\n'.join('- [ ] '+c for c in s['criteria']))
        (d/'index.html').write_text(head(s['name']+' · '+s['product'],s['lead'],'../',s['slug']+'/')+f'''<body data-subject="{s['slug']}" style="--accent:{s['accent']};--soft:{s['soft']}">{header()}<main id="main" class="sh-main"><p class="breadcrumb"><a href="../index.html">Xưởng theo môn</a><span>/</span>{E(s['name'])}</p><section class="subject-hero mode-{s['mode']}"><div><p class="eyebrow">{E(s['name'])} · SẢN PHẨM MẪU CHUYÊN SÂU</p><h1>{E(s['title'])}</h1><p class="lead">{E(s['lead'])}</p><div class="hero-meta"><span>{E(s['level'])}</span><span>{s['minutes']} phút gợi ý</span><span>Chạy ngay trong trình duyệt</span></div><a class="sh-button" href="#thu-san-pham">Thử {E(s['product'].split(' · ')[0])}</a></div><figure class="hero-art"><img src="../assets/{s['slug']}.svg" alt="{E(s['product'])}" width="480" height="355"><figcaption>Mẫu tự biên soạn · hình và thao tác gắn nhiệm vụ học tập</figcaption></figure></section>
<nav class="section-nav" aria-label="Nội dung trang"><a href="#thu-san-pham">Trải nghiệm</a><a href="#to-chuc">Tổ chức dạy học</a><a href="#phieu">Phiếu học tập</a><a href="#danh-gia">Đánh giá</a><a href="#prompt">Làm lại với AI</a></nav>
<section id="thu-san-pham" class="experience-section"><div class="section-head"><div><p class="eyebrow">SẢN PHẨM DÙNG ĐƯỢC</p><h2>{E(s['product'])}</h2></div><p>Thử một quyết định, quan sát kết quả và giải thích bằng chứng. Mô hình chạy theo quy tắc; không gọi AI trực tiếp.</p></div><div class="challenge"><b>Nhiệm vụ xuất phát</b><p>{E(s['challenge'])}</p></div><div id="interactive" class="interactive"><noscript>Vui lòng bật JavaScript để thử sản phẩm. Phiếu và hướng dẫn bên dưới vẫn đọc, tải và in được.</noscript></div><p class="scope-note">{E(s['check'])}</p></section>
<section id="to-chuc" class="teaching-section"><div class="section-head"><div><p class="eyebrow">TỪ SẢN PHẨM ĐẾN TIẾT HỌC</p><h2>Giáo viên tổ chức thế nào?</h2></div><a class="sh-button secondary" href="bo-day-hoc.md" download>Tải bộ dạy học · MD</a></div><p class="scope-note">Mục tiêu và khối lớp dưới đây là đề xuất minh họa; giáo viên đối chiếu yêu cầu cần đạt, bài học và điều kiện lớp trước khi dùng.</p><div class="teaching-grid"><div><h3>Mục tiêu quan sát được</h3><ul class="goal-list">{''.join('<li>'+E(v)+'</li>' for v in s['goals'])}</ul><div class="teacher-lens"><h3>Câu hỏi mở tư duy</h3>{''.join('<p>'+E(v)+'</p>' for v in s['questions'])}</div></div><ol class="lesson-flow">{''.join(f'<li><h3>{E(t)}</h3><p>{E(v)}</p></li>' for t,v in s['steps'])}</ol></div><div class="adaptation"><article><h3>Cần thêm giàn đỡ</h3><p>{E(s['support'])}</p></article><article><h3>Sẵn sàng mở rộng</h3><p>{E(s['stretch'])}</p></article><article><h3>Khi dùng bản giấy</h3><p>{E(s['offline'])}</p></article></div></section>
<section id="phieu" class="worksheet-section"><div class="section-head"><div><p class="eyebrow">MINH CHỨNG DO NGƯỜI HỌC TẠO</p><h2>Phiếu thực hành của tôi</h2></div><a class="text-link" href="phieu-hoc-tap.md" download>Tải phiếu trắng · MD</a></div><p>Ghi dự đoán, bằng chứng và cách sửa. Không nhập tên hay thông tin nhận diện học sinh. Bản nháp riêng cho môn này được giữ trên thiết bị nếu trình duyệt cho phép.</p><form id="worksheet-form">{''.join(f'<label class="worksheet-question" for="answer-{i}"><span>Nhiệm vụ {i+1}</span><b>{E(v)}</b><textarea id="answer-{i}" name="answer-{i}" rows="4" maxlength="6000"></textarea></label>' for i,v in enumerate(s['worksheet']))}<label class="worksheet-question" for="reflection"><b>Điều tôi đã sửa sau khi quan sát hoặc nhận phản hồi</b><textarea id="reflection" name="reflection" rows="3" maxlength="4000"></textarea></label><div class="worksheet-actions"><button type="button" class="sh-button" id="export-work">Tải bài làm · JSON</button><button type="button" class="sh-button secondary" id="export-text">Tải bài làm · TXT</button><button type="button" class="sh-button secondary" id="print-work">In phiếu / lưu PDF</button><button type="button" class="text-link" id="clear-work">Xóa bản nháp môn này</button></div><p id="worksheet-status" class="status" role="status" aria-live="polite"></p></form></section>
<section id="danh-gia" class="assessment-section"><div class="section-head"><div><p class="eyebrow">ĐÁNH GIÁ QUA MINH CHỨNG</p><h2>Điều gì cho thấy người học hiểu?</h2></div><p>Tự kiểm, trao đổi đồng đẳng rồi để giáo viên xem xét. Không tự chấm điểm năng lực từ thao tác trên trang.</p></div><div class="criteria-list">{''.join(f'<label><input type="checkbox" name="criterion-{i}"><span>{E(c)}</span></label>' for i,c in enumerate(s['criteria']))}</div><div class="assessment-grid"><details><summary>Tham chiếu cho giáo viên · mở sau khi thử</summary><p>{E(s['expected'])}</p></details><details><summary>Ngộ nhận và điểm cần phản biện</summary><p>{E(s['misconception'])}</p></details></div><div class="rubric-note"><b>Cách dùng tiêu chí</b><p><strong>Cần hỗ trợ:</strong> còn lỗi trọng tâm hoặc chưa có minh chứng. <strong>Đạt:</strong> thực hiện đúng tiêu chí và chỉ ra được bằng chứng trong bài. <strong>Vững:</strong> giải thích được lý do, tự kiểm tra hoặc điều chỉnh khi điều kiện thay đổi. Giáo viên ghi nhận theo từng tiêu chí, không gộp thành nhãn năng lực.</p></div></section>
<section id="prompt" class="prompt-section"><div><p class="eyebrow">TỪ MẪU ĐẾN SẢN PHẨM RIÊNG</p><h2>Làm một biến thể cho lớp của thầy cô.</h2><p>Giữ cấu trúc nhiệm vụ và phép kiểm; thay bài học, ngữ liệu và mức hỗ trợ. Dán prompt vào công cụ AI thầy cô lựa chọn sau khi đã điền dữ kiện.</p><label for="prompt-context">Bối cảnh lớp / bài học muốn thay<input id="prompt-context" maxlength="1500" placeholder="Ví dụ: bài đang dạy, điều học sinh đã biết, thiết bị…"></label><div class="prompt-actions"><button class="sh-button" id="copy-prompt">Sao chép Master Prompt</button><a class="sh-button secondary" href="master-prompt.txt" download>Tải prompt · TXT</a></div><p id="prompt-status" class="status" role="status"></p><a class="text-link" href="{BASE}prompts.html?bank={s['bank']}">Đọc thêm kho {s['bank']} trên website học liệu</a></div><details class="prompt-reader"><summary>Đọc toàn bộ Master Prompt</summary><pre id="master-prompt">{E(prompt(s))}</pre></details></section>
<section class="source-section"><h2>Nguồn và phạm vi sử dụng</h2><p>Truy cập nguồn: 27/11/2026. Các liên kết bên dưới là tài liệu tham khảo; sản phẩm, phiếu và hình minh họa trên trang do bộ học liệu tự biên soạn, không phải sản phẩm của đơn vị được dẫn.</p>{('<ul>'+''.join(f'<li><a href="{E(u)}" target="_blank" rel="noopener">{E(t)}</a></li>' for t,u in s['sources'])+'</ul>') if s['sources'] else '<p>Ngữ liệu, tình huống và dữ liệu của mẫu này là sáng tác hoặc giả định của bộ học liệu; không dùng tác phẩm hay dữ liệu học sinh thật.</p>'}<p>AI hỗ trợ soạn và biến thể; giáo viên thẩm định kiến thức, bản quyền và thiết kế sư phạm. Chưa có đo lường hiệu quả học tập của các mẫu. <a href="{BASE}#huong-dan">Đọc định hướng sử dụng học liệu</a>.</p></section><section class="next-subject"><h2>Khám phá một cách học khác</h2><div>{''.join(f'<a href="../{o["slug"]}/index.html">{E(o["name"])}<span>{E(o["product"])}</span></a>' for o in [SUBJECTS[(SUBJECTS.index(s)+1)%len(SUBJECTS)],SUBJECTS[(SUBJECTS.index(s)+4)%len(SUBJECTS)]])}</div></section></main>{footer()}</body></html>''')
    cards=''.join(f'''<article class="subject-card" data-group="{E(s['group'])}" data-search="{E(s['name']+' '+s['title']+' '+s['product'])}" style="--accent:{s['accent']};--soft:{s['soft']}"><a href="{s['slug']}/index.html" class="card-art"><img src="assets/{s['slug']}.svg" width="480" height="355" loading="lazy" alt="{E(s['product'])}"></a><div class="subject-card-body"><p class="card-subject">{E(s['name'])}</p><h2><a href="{s['slug']}/index.html">{E(s['product'])}</a></h2><p>{E(s['lead'])}</p><div class="card-meta">{E(s['level'])} · {s['minutes']} phút gợi ý</div><a class="card-enter" href="{s['slug']}/index.html">Mở xưởng {E(s['name'])}</a></div></article>''' for s in SUBJECTS)
    (OUT/'index.html').write_text(head('Xưởng sản phẩm mẫu theo môn học','13 không gian thực hành với sản phẩm tương tác, kịch bản dạy học, phiếu, đánh giá và Master Prompt riêng từng môn.','','')+f'''<body class="hub-body">{header(True)}<main id="main" class="sh-main"><section class="hub-hero"><div><p class="eyebrow">HỌC LIỆU THEO BẢN CHẤT MÔN HỌC</p><h1>Mỗi môn học,<br>một xưởng sáng tạo.</h1><p class="lead">Đồ thị để lập luận. Chứng cứ để đọc sâu. Mô hình để khám phá. Chọn môn của thầy cô và mở một sản phẩm dùng được ngay.</p><div class="hero-actions"><a class="sh-button" href="#danh-muc">Khám phá 13 xưởng</a><a class="text-link" href="../resources/subject-studio/Bo_san_pham_13_mon.zip" download>Tải bộ 13 xưởng ngoại tuyến · ZIP</a></div><p class="hub-detail">Sản phẩm tương tác · Kịch bản tổ chức · Phiếu thực hành · Tiêu chí đánh giá · Master Prompt</p></div><div class="hub-mosaic" aria-label="Ba kiểu trải nghiệm khác nhau"><figure><img src="assets/toan.svg" width="480" height="355" alt="Đồ thị chi phí hai phương án"><figcaption>Tư duy bằng đồ thị</figcaption></figure><figure><img src="assets/mi-thuat.svg" width="480" height="355" alt="Hai thiết kế poster"><figcaption>Diễn đạt bằng hình</figcaption></figure><figure><img src="assets/khoa-hoc-tu-nhien.svg" width="480" height="355" alt="Mạch điện và biến kiểm soát"><figcaption>Kiểm tra bằng mô hình</figcaption></figure></div></section><div class="hub-principle"><strong>Thử trước. Giải thích sau. Tự tay làm lại.</strong><p>Mỗi trang có một sản phẩm đặc trưng và cách chuyển thành hoạt động học tập. Các mẫu chạy theo quy tắc trong trình duyệt, không cần tài khoản hoặc khóa API.</p></div><section id="danh-muc"><div class="section-head"><div><p class="eyebrow">CHỌN MÔN ĐỂ BẮT ĐẦU</p><h2>Công cụ khác nhau.<br>Câu hỏi học tập cũng khác.</h2></div><div class="hub-search"><label for="subject-search">Tìm môn, sản phẩm hoặc chủ đề</label><input id="subject-search" type="search" placeholder="Thử: đồ thị, hội thoại, nhịp, bản đồ…"></div></div><div class="hub-filters" role="group" aria-label="Nhóm môn"><button aria-pressed="true" data-filter="">Tất cả</button>{''.join(f'<button aria-pressed="false" data-filter="{E(g)}">{E(g)}</button>' for g in dict.fromkeys(s['group'] for s in SUBJECTS))}</div><p id="subject-count" class="status" role="status">13 xưởng học liệu</p><div class="subject-grid">{cards}</div><div id="subject-empty" class="empty-state" hidden><h3>Chưa có xưởng phù hợp</h3><p>Thử tên môn ngắn hơn hoặc xóa bộ lọc.</p><button class="sh-button secondary" id="reset-filter">Xem tất cả môn</button></div></section><section class="hub-usage"><h2>Dùng trong buổi tập huấn</h2><div><p><b>Nhóm bộ môn</b><br>Mở sản phẩm, thử nhiệm vụ và ghi một bằng chứng học tập. Thảo luận vì sao cách biểu diễn phù hợp với môn.</p><p><b>Tự làm một biến thể</b><br>Điền bối cảnh vào Master Prompt. Yêu cầu AI tạo bản mới; dùng phép kiểm và ngộ nhận của mẫu để thẩm định.</p><p><b>Chia sẻ để cải tiến</b><br>Nộp sản phẩm cùng phiếu, nguồn và ghi chú đã sửa gì. Dùng tiêu chí của môn để phản hồi, thay vì chỉ nhận xét giao diện.</p></div></section></main>{footer()}</body></html>''')
    (OUT/'assets/data.js').write_text('window.SUBJECT_STUDIOS='+json.dumps(SUBJECTS,ensure_ascii=False,separators=(',',':'))+';\n')
    print(f'Built {len(SUBJECTS)} subject pages and hub.')

def package():
    from deterministic_zip import StableZipFile
    d=ROOT/'docs/resources/subject-studio';d.mkdir(parents=True,exist_ok=True)
    with StableZipFile(d/'Bo_san_pham_13_mon.zip','w',zipfile.ZIP_DEFLATED) as z:
        z.writestr('BAT_DAU.html','<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=mon-hoc/index.html"><a href="mon-hoc/index.html">Mở xưởng học liệu 13 môn</a>')
        z.writestr('README.txt','Giải nén toàn bộ, mở BAT_DAU.html. 13 sản phẩm chạy trong trình duyệt; không cần mạng hay API. Trình duyệt có thể hạn chế lưu bản nháp khi mở file://: hãy tải bài làm. Các liên kết về website khóa học hoặc nguồn tham khảo cần mạng. Âm thanh cần bấm Phát. In/lưu PDF bằng hộp thoại của trình duyệt. Dữ liệu và ngữ liệu hư cấu được gắn nhãn trên từng trang.\n')
        for p in sorted(OUT.rglob('*')):
            if p.is_file():z.write(p,p.relative_to(ROOT/'docs'))
        for p in sorted((ROOT/'docs/assets/fonts').glob('*')):
            if p.is_file():z.write(p,p.relative_to(ROOT/'docs'))
        z.write(ROOT/'docs/assets/favicon.svg','assets/favicon.svg')
        for name in ['style.css','ui.css','ui.js','visual-entry.css']:
            p=ROOT/'docs/assets'/name
            if p.exists():z.write(p,'assets/'+name)
        visual=ROOT/'docs/truc-quan'
        if visual.exists():
            for p in sorted(visual.rglob('*')):
                if p.is_file():z.write(p,p.relative_to(ROOT/'docs'))
        guide=ROOT/'docs/resources/subject-studio/HUONG_DAN.md'
        if guide.exists():z.writestr('resources/subject-studio/HUONG_DAN.md',guide.read_text().replace('[Tải bộ ngoại tuyến](Bo_san_pham_13_mon.zip)','Bản ngoại tuyến đã giải nén').replace('(Bo_san_pham_13_mon_v1.zip)','('+BASE+'resources/subject-studio/Bo_san_pham_13_mon_v1.zip)').replace('(Bo_san_pham_13_mon_v2.zip)','('+BASE+'resources/subject-studio/Bo_san_pham_13_mon_v2.zip)').replace('(Bo_san_pham_13_mon_v3_Office.zip)','('+BASE+'resources/subject-studio/Bo_san_pham_13_mon_v3_Office.zip)'))
        office_guide=ROOT/'docs/resources/subject-studio/TEP_WORD_POWERPOINT_PDF.md'
        if office_guide.exists():z.writestr('resources/subject-studio/TEP_WORD_POWERPOINT_PDF.md',office_guide.read_text().replace('(Bo_san_pham_13_mon.zip)','('+BASE+'resources/subject-studio/Bo_san_pham_13_mon.zip)').replace('(Bo_san_pham_13_mon_v2.zip)','('+BASE+'resources/subject-studio/Bo_san_pham_13_mon_v2.zip)').replace('(Bo_san_pham_13_mon_v3_Office.zip)','('+BASE+'resources/subject-studio/Bo_san_pham_13_mon_v3_Office.zip)').replace('(Bo_san_pham_13_mon_v1.zip)','('+BASE+'resources/subject-studio/Bo_san_pham_13_mon_v1.zip)').replace('(Bo_san_pham_13_mon_v2.zip)','('+BASE+'resources/subject-studio/Bo_san_pham_13_mon_v2.zip)').replace('(Bo_san_pham_13_mon_v3_Office.zip)','('+BASE+'resources/subject-studio/Bo_san_pham_13_mon_v3_Office.zip)'))
        report=ROOT/'docs/resources/subject-studio/KIEM_DINH.md'
        if report.exists():z.write(report,'resources/subject-studio/KIEM_DINH.md')
    print('Packaged offline studios.')
    from integrate_literature_lab import integrate as integrate_literature
    integrate_literature()

if __name__=='__main__':
    build()
    from build_teacher_workspaces import extend
    extend(SUBJECTS,OUT,BASE)
    if all((OUT/s['slug']/'tai-lieu/v1/bai-giang.pdf').exists() for s in SUBJECTS):
        from integrate_office_samples import integrate
        integrate()
    from upgrade_ui import upgrade
    upgrade()
    package()

# Instructor policy: keep web resources online and omit offline copies.
if __name__ == "__main__":
    from enforce_online_only import enforce
    enforce()

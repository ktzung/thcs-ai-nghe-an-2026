"""Extend all 13 existing pages with six daily-work recipes and sample artifacts."""
import html,json,re
from pathlib import Path
from subject_workflows import all_workflows
E=lambda v:html.escape(str(v),quote=True)

def md_html(value):
    blocks=[]
    for chunk in value.split('\n\n'):
        lines=chunk.strip().splitlines()
        if not lines:continue
        result=[];lst=False
        for line in lines:
            if line.startswith('- '):
                if not lst:result.append('<ul>');lst=True
                result.append('<li>'+E(line[2:])+'</li>');continue
            if lst:result.append('</ul>');lst=False
            m=re.match(r'^(#{1,3}) (.+)$',line)
            result.append(f'<h{len(m[1])}>{E(m[2])}</h{len(m[1])}>' if m else '<p>'+E(line)+'</p>')
        if lst:result.append('</ul>')
        blocks.append(''.join(result))
    return '\n'.join(blocks)

def extend(subjects,out,base):
    data=all_workflows(subjects)
    for s in subjects:
        d=out/s['slug'];w=data[s['slug']]
        w.update(subject=s['name'],slug=s['slug'],topic=s['product'],level=s['level'],goals=s['goals'],minutes=s['minutes'],source=s['expected']+'\n'+'\n'.join(t+': '+u for t,u in s['sources']))
        (d/'workflows-data.js').write_text('window.TEACHER_WORKSPACE='+json.dumps(w,ensure_ascii=False,separators=(',',':'))+';\n')
        samples=d/'cong-viec';prompts=d/'prompts';samples.mkdir(exist_ok=True);prompts.mkdir(exist_ok=True)
        for j in w['jobs']:
            (samples/(j['id']+'.md')).write_text(j['sample'])
            guide='\n\n'.join('## '+t+'\n'+v for t,v in j['steps'])
            (samples/(j['id']+'-huong-dan.md')).write_text('# '+j['label']+' · '+s['name']+'\n\n'+guide+'\n\n## Nghiệm thu\n'+'\n'.join('- '+c for c in j['checks']))
            (prompts/(j['id']+'.txt')).write_text(j['prompt'])
            math='''<link rel="stylesheet" href="../../assets/vendor/katex/katex.min.css"><script defer src="../../assets/vendor/katex/katex.min.js"></script><script defer src="../../assets/vendor/katex/auto-render.min.js"></script>''' if s['slug']=='toan' else ''
            (samples/(j['id']+'.html')).write_text(f'''<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{E(j['title'])}</title><link rel="stylesheet" href="../../assets/studio.css"><link rel="stylesheet" href="../../assets/workflows.css">{math}<script defer src="../../assets/sample-view.js"></script></head><body class="sample-page" data-kind="{j['id']}" data-subject="{s['slug']}" style="--accent:{s['accent']};--soft:{s['soft']}"><header class="sample-header"><a href="../index.html#viec-{j['id']}">Về chuyên trang {E(s['name'])}</a><span>Mẫu biên soạn sẵn · giáo viên thẩm định</span><button id="sample-print" class="sh-button secondary">In / lưu PDF</button></header><main class="sample-document" data-math-content>{md_html(j['sample'])}</main><footer class="sample-footer"><p>Mục tiêu, dữ liệu và thang điểm là minh họa, không phải xác nhận yêu cầu của một đề thi chính thức. <a href="{j['id']}.md" download>Tải bản chỉnh sửa MD</a> · <a href="../prompts/{j['id']}.txt" download>Tải Master Prompt</a></p></footer></body></html>''')
        template='''<section id="cong-viec" class="teacher-workspace"><div class="section-head"><div><p class="eyebrow">TỪ CÔNG VIỆC HẰNG NGÀY ĐẾN SẢN PHẨM</p><h2>Hôm nay thầy cô cần làm gì?</h2></div><p>Chọn một việc, xem mẫu đã điền, làm theo từng bước rồi điều chỉnh Master Prompt cho bài đang dạy.</p></div><div class="workflow-intro"><b>6 kho công việc · 6 sản phẩm mẫu · 6 Master Prompt</b><span>Mẫu minh họa do bộ học liệu biên soạn. Khi đổi bài, thay ngữ liệu và thẩm định lại đáp án.</span></div><div id="teacher-workspace-root"><noscript><p>Bật JavaScript để chỉnh prompt và dùng các thẻ công việc. Có thể đọc trực tiếp các bản mẫu:</p>LINKS</noscript></div></section>'''
        links='<ul>'+''.join(f'<li><a href="cong-viec/{j["id"]}.html">{E(j["label"])}</a></li>' for j in w['jobs'])+'</ul>'
        special=f'''<section class="subject-craft" id="dac-thu"><div><p class="eyebrow">NGHIỆP VỤ ĐẶC THÙ {E(s['name']).upper()}</p><h2>{E(w['special']['title'])}</h2><p class="craft-route">{E(w['special']['route'])}</p></div><ul>{''.join('<li>'+E(v)+'</li>' for v in w['special']['tips'])}</ul></section>'''
        if s['slug']=='toan':
            special+='''<section id="xuong-cong-thuc" class="formula-workshop"><div class="section-head"><div><p class="eyebrow">CÔNG CỤ DÙNG NGAY · TOÁN</p><h2>Soạn công thức có thể chỉnh sửa.</h2></div><p>Gõ LaTeX, kiểm tra bản hiển thị rồi sao chép mã hoặc tải MathML/HTML. Kết quả hiển thị không thay việc kiểm tra tính đúng của công thức.</p></div><div class="formula-layout"><div><label for="formula-input">Mã LaTeX<textarea id="formula-input" rows="5" maxlength="4000">\\frac{12+5x-(24+3x)}{2}=x-6</textarea></label><div class="formula-presets"><button data-formula="fraction">Phân số</button><button data-formula="system">Hệ phương trình</button><button data-formula="root">Căn thức</button><button data-formula="geometry">Hình học</button></div><div class="lab-actions"><button id="formula-copy" class="sh-button">Sao chép LaTeX</button><button id="formula-export" class="sh-button secondary">Tải công thức · HTML/MathML</button></div><p id="formula-status" class="status" role="status"></p></div><div><p class="eyebrow">XEM TRƯỚC</p><div id="formula-preview" class="formula-preview" aria-live="polite"></div><p class="scope-note">Word: tạo vùng Insert → Equation, chọn định dạng LaTeX/UnicodeMath theo phiên bản rồi kiểm tra dạng Professional. Khi dán không đúng, dùng công cụ Equation của Word để sửa; bản HTML/MathML không bảo đảm tự chuyển thành công thức Word ở mọi phiên bản.</p><a href="https://support.microsoft.com/en-us/word/training/write-an-equation-or-formula" target="_blank" rel="noopener">Hướng dẫn Equation của Microsoft</a> · <a href="https://katex.org/docs/supported.html" target="_blank" rel="noopener">Cú pháp KaTeX hỗ trợ</a></div></div></section>'''
        p=d/'index.html';page=p.read_text()
        page=page.replace('</head>',f'<link rel="stylesheet" href="../assets/workflows.css"><script defer src="workflows-data.js"></script><script defer src="../assets/workflows.js"></script>'+('''<link rel="stylesheet" href="../assets/vendor/katex/katex.min.css"><script defer src="../assets/vendor/katex/katex.min.js"></script><script defer src="../assets/vendor/katex/auto-render.min.js"></script>''' if s['slug']=='toan' else '')+'</head>')
        page=page.replace('<a class="sh-button" href="#thu-san-pham">','<a class="sh-button" href="#cong-viec">Chọn công việc hôm nay</a><a class="text-link hero-lab-link" href="#thu-san-pham">')
        page=page.replace('<nav class="section-nav" aria-label="Nội dung trang">','<nav class="section-nav" aria-label="Nội dung trang"><a href="#cong-viec">Công việc hằng ngày</a><a href="#dac-thu">Nghiệp vụ đặc thù</a>')
        page=page.replace('<section id="thu-san-pham"',template.replace('LINKS',links)+special+'<section id="thu-san-pham"')
        page=page.replace('<p class="hero-copy">','<p class="hero-copy">')
        page=page.replace(' · SẢN PHẨM MẪU CHUYÊN SÂU',' · KHÔNG GIAN LÀM VIỆC CỦA GIÁO VIÊN')
        page=page.replace('<span>Chạy ngay trong trình duyệt</span>','<span>6 kho công việc + lab bộ môn</span>')
        page=page.replace('<section class="source-section">','<section class="source-section"><p>Tham khảo cách tổ chức nhiệm vụ – lab – prompt từ <a href="https://hieutachi.github.io/ngu-van-ai-thcs/#/home" target="_blank" rel="noopener">Ngữ văn số THCS</a>. Nội dung, bộ mẫu công việc và mã triển khai của chuyên trang này được biên soạn riêng.</p>')
        p.write_text(page)
    hub=out/'index.html';page=hub.read_text().replace('Sản phẩm tương tác · Kịch bản tổ chức · Phiếu thực hành · Tiêu chí đánh giá · Master Prompt','78 bộ công việc mẫu · 78 Master Prompt · 13 lab đặc trưng · Nghiệp vụ riêng từng môn')
    page=page.replace('Chọn môn của thầy cô và mở một sản phẩm dùng được ngay.','Chọn môn của thầy cô để soạn giáo án, bài giảng, trò chơi, đề kiểm tra, phản hồi và đề cương sáng kiến.')
    page=page.replace('Mỗi trang có một sản phẩm đặc trưng và cách chuyển thành hoạt động học tập.','Mỗi chuyên trang có sáu kho công việc hằng ngày, mẫu đã điền, prompt có thể chỉnh và hướng dẫn tạo – kiểm tra – sửa từng bước.')
    page=page.replace('data-search="', 'data-search="giáo án kế hoạch bài dạy bài giảng trò chơi đề kiểm tra phản hồi sáng kiến master prompt ')
    page=page.replace('<div class="card-meta">','<p class="card-meta">6 kho công việc + lab đặc trưng</p><div class="card-meta">')
    hub.write_text(page)
    print('Built 78 daily-work recipes, prompts, guides and standalone examples across 13 subjects.')

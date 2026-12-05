#!/usr/bin/env python3
"""Build the six-module practice page and clear entry points without replacing practical assignments."""
import hashlib,html,json,re,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1];D=ROOT/'docs';OUT=D/'kiem-tra-cuoi-khoa';V='assessment-200-20261206.1'
sys.path.insert(0,str(ROOT/'scripts'))
from upgrade_ui import header,footer
from promote_web_slides import assignment,replace_assignment
E=lambda x:html.escape(str(x),quote=True)
GAME='https://nghe-an-hoc-lieu-so-2026.hieu-ta-chi-7423.chatgpt.site/kiem-tra-200'
ADMIN='https://nghe-an-hoc-lieu-so-2026.hieu-ta-chi-7423.chatgpt.site/#admin'
def build():
 source=json.loads((ROOT/'scripts/assessment/course-questions.json').read_text())
 refs=json.loads((ROOT/'scripts/assessment/reference-map.json').read_text());by={(r['module'],r['lesson']):r for r in refs}
 deck=json.loads((D/'bai-giang/assets/deck.js').read_text().split('=',1)[1].strip().removesuffix(';'))
 modules=[{'id':i+1,'title':c['title']} for i,c in enumerate(deck['chapters'])]
 assert len(source)==200 and [sum(q['module']==m for q in source) for m in range(1,7)]==[34,34,33,33,33,33]
 assert len({q['id'] for q in source})==len(source)
 questions=[]
 for q in source:
  if not q.get('options'):continue
  assert len(q['options'])==4 and len(set(q['options']))==4 and q.get('explanation'),q['id']
  rq=[]
  for ref in q['lessons']:
   r=by[(ref['module'],ref['lesson'])];href=r['href']
   if href.startswith('/'):href='https://ktzung.github.io/thcs-ai-nghe-an-2026'+href
   rq.append({'module':r['module'],'slideTitle':r['title'],'slideNumber':r['globalSlide'],'href':href,'note':r.get('note','')})
  questions.append({**{k:q[k] for k in ['id','module','text','options','explanation']},'example':q.get('example',''),'wrongExplanations':q.get('wrongExplanations',[]),'references':rq})
 version=hashlib.sha256(json.dumps(questions,ensure_ascii=False,sort_keys=True).encode()).hexdigest()[:16]
 (OUT/'assets').mkdir(parents=True,exist_ok=True)
 (OUT/'assets/bank.json').write_text(json.dumps({'version':version,'total':len(source),'modules':modules,'questions':questions},ensure_ascii=False,separators=(',',':'))+'\n')
 head=f'''<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Kiểm tra tổng kết · 6 chuyên đề</title><meta name="description" content="200 câu hỏi tổng kết 6 chuyên đề, bài kiểm tra đủ 200 câu mỗi lượt, đáp án có giải thích và tham chiếu Web Slide. Bài kiểm tra 200 câu ghi nhận kết quả riêng cho giảng viên."><meta name="theme-color" content="#153553"><link rel="canonical" href="https://ktzung.github.io/thcs-ai-nghe-an-2026/kiem-tra-cuoi-khoa/"><link rel="icon" href="../assets/favicon.svg"><link rel="stylesheet" href="../assets/style.css"><link rel="stylesheet" href="../assets/ui.css?v={V}"><link rel="stylesheet" href="assets/course.css?v={V}"><script defer src="../assets/ui.js?v={V}"></script><script defer src="assets/course.js?v={V}"></script></head>'''
 body=f'''<main id="main" class="cq-wrap"><p class="breadcrumb"><a href="../index.html">Trang chủ</a> / Kiểm tra tổng kết</p><section class="cq-hero"><div><p class="eyebrow">TỔNG KẾT CHƯƠNG TRÌNH · 6 CHUYÊN ĐỀ</p><h1>Hiểu đến đâu.<br>Đối chiếu ngay.</h1><p>Ôn kiến thức và xử lý tình huống sau 6 buổi tập huấn. Mỗi câu có giải thích và đường dẫn đến bài giảng để xem lại.</p><div class="cq-actions"><a class="button primary" href="#on-tap">Ôn tập ngay</a><button class="button outline" type="button" data-open-recorded>Làm đủ 200 câu và lưu kết quả</button></div></div><aside><strong id="cq-bank-count">Ngân hàng 200 câu · 6 chuyên đề</strong><p>Bài tổng kết gồm đủ 200 câu cho mỗi lượt; mỗi chuyên đề có 33–34 câu. Có thể ôn riêng theo chuyên đề. Câu và vị trí đáp án được trộn mỗi lượt.</p><p class="cq-note">Cần làm sản phẩm thực hành theo môn? <a href="../de-thi/">Mở đề thực hành cuối khóa</a>.</p></aside></section><div class="cq-tabs" role="tablist" aria-label="Chọn cách làm bài"><button id="cq-tab-practice" role="tab" aria-selected="true" aria-controls="cq-practice" data-course-tab="practice">Ôn tập có giải thích</button><button id="cq-tab-recorded" role="tab" aria-selected="false" aria-controls="cq-recorded" data-course-tab="recorded">Bài thi có lưu kết quả</button></div><section id="cq-practice" role="tabpanel" aria-labelledby="cq-tab-practice"><div class="cq-toolbar"><label>Phạm vi câu hỏi<select id="cq-module"><option value="all">Tổng hợp cả 6 chuyên đề</option></select></label><label>Số câu mỗi lượt<select id="cq-count"><option value="200">200 câu</option></select></label><button class="button primary" type="button" id="cq-new">Bắt đầu lượt ôn mới</button></div><p class="cq-note">Chọn phạm vi và số câu rồi bấm “Bắt đầu lượt ôn mới”. Lượt ôn lưu trong trình duyệt này; chưa gửi thống kê cho giảng viên.</p><p class="cq-status" id="cq-status" role="status" aria-live="polite"></p><div id="cq-app"><p role="status">Đang mở ngân hàng câu hỏi…</p></div><noscript><p class="cq-error">Cần bật JavaScript để ôn tập. Có thể <a href="{GAME}" target="_blank" rel="noopener">mở bài thi có lưu kết quả</a>.</p></noscript></section><section id="cq-recorded" role="tabpanel" aria-labelledby="cq-tab-recorded" hidden><div class="cq-recorded-note"><p><strong>Bài kiểm tra tổng kết · đủ 200 câu · tối đa 400 điểm.</strong></p><p>Khai báo họ tên, trường/lớp và lớp tập huấn. Học viên không cần đăng nhập ChatGPT. Trả lời đủ 200 câu mới nộp bài. Tiến độ được lưu để tiếp tục trong cùng trình duyệt. Khi hoàn thành, kết quả được lưu cho giảng viên; quy định khóa/mở và số lượt do giảng viên thiết lập.</p><p>Nếu khung bên dưới không mở trên thiết bị này, <a href="{GAME}" target="_blank" rel="noopener">mở trực tiếp bài thi trong tab mới</a>.</p><p><a href="{ADMIN}" target="_blank" rel="noopener">Giảng viên: đăng nhập để xem thống kê và xuất CSV</a>.</p></div><iframe id="cq-recorded-frame" class="cq-frame" data-src="{GAME}" title="Bài kiểm tra tổng kết đủ 200 câu có lưu kết quả" allow="fullscreen" allowfullscreen></iframe></section></main>'''
 (OUT/'index.html').write_text(head+'<body>'+header('../','exam')+body+footer('../')+'</body></html>')
 # Homepage has separate links for knowledge and project assessment.
 p=D/'index.html';s=p.read_text()
 s=re.sub(r'<a\b(?=[^>]*href="de-thi/")[^>]*>\s*<(?:span|small)>Bài kiểm tra cuối khoá</(?:span|small)>.*?</a>', '<a href="kiem-tra-cuoi-khoa/"><span>Tổng kết 6 chuyên đề</span><b>Kiểm tra kiến thức</b><small>Ôn tập có giải thích hoặc thi có lưu kết quả cho giảng viên</small></a>',s,count=1,flags=re.S)
 if 'data-practical-entry' not in s:
  s=re.sub(r'(<nav class="home-paths[^"]*".*?</nav>)',r'\1<p class="wrap home-subject-note" data-practical-entry>Đánh giá bằng sản phẩm: <a href="de-thi/">Mở đề thực hành theo môn</a>.</p>',s,count=1,flags=re.S)
 # Remove the older fallback once the prominent home-path card is available.
 s=re.sub(r'<section class="wrap"><h2>Kiểm tra tổng kết\s*6 chuyên đề</h2><a class="button primary" href="kiem-tra-cuoi-khoa/">Mở câu hỏi tổng kết</a><a class="button outline" href="de-thi/">Đề thực hành theo môn</a></section>','',s)
 if 'href="kiem-tra-cuoi-khoa/"' not in s:
  s=s.replace('</main>','<section class="wrap"><h2>Kiểm tra tổng kết 6 chuyên đề</h2><a class="button primary" href="kiem-tra-cuoi-khoa/">Mở câu hỏi tổng kết</a><a class="button outline" href="de-thi/">Đề thực hành theo môn</a></section></main>',1)
 s=s.replace('124 mô phỏng, trò chơi, rubric','161 mô phỏng, trò chơi, rubric').replace('Studio13môn & STEM','Studio đa cấp & STEM').replace('Studio 13 môn & STEM','Studio đa cấp & STEM').replace('Studio 13 môn &amp; STEM','Studio đa cấp &amp; STEM').replace('Tải Word/PDF, đối chiếu rubric.','Xem đề, đáp án và đối chiếu rubric.');p.write_text(s)
 # Make the existing practical-assignment landing point explicitly offer the missing knowledge quiz.
 p=D/'de-thi/index.html';s=p.read_text();marker='COURSE-KNOWLEDGE-ENTRY';s=re.sub(r'<!--'+marker+r':START-->.*?<!--'+marker+r':END-->','',s,flags=re.S)
 entry=f'<!--{marker}:START--><section class="wrap" style="margin:24px auto;padding:22px;background:#e5f3f0;border-left:4px solid #0d6b63"><h2>Tìm câu hỏi tổng kết 6 chuyên đề?</h2><p>Trang này là đề tạo sản phẩm thực hành theo môn. Câu hỏi kiến thức, giải thích đáp án và bài thi có lưu kết quả ở khu riêng.</p><a class="button primary" href="../kiem-tra-cuoi-khoa/">Mở bài kiểm tra kiến thức tổng kết</a></section><!--{marker}:END-->'
 pos=s.find('</section>',s.find('<main'))
 s=s[:pos+10]+entry+s[pos+10:] if pos>=0 else s.replace('</main>',entry+'</main>',1);p.write_text(s)
 # Shared navigation: precise label; retain project assignment via its own label/link.
 for p in D.rglob('*.html'):
  rel=p.relative_to(D).as_posix()
  if rel.startswith(('versions/','bai-giang/')):continue
  s=p.read_text();before=s
  def nav(m):
   content=m[0]
   def exam_link(a):
    anchor=a[0]
    if re.search(r'>(?:Đề thi|Đề thi cuối khoá|Kiểm tra cuối khóa)</a>$',anchor):
     anchor=re.sub(r'(href="[^"\n]*)de-thi/',r'\1kiem-tra-cuoi-khoa/',anchor)
     anchor=re.sub(r'(data-online="[^"\n]*)de-thi/',r'\1kiem-tra-cuoi-khoa/',anchor)
     anchor=re.sub(r'>[^<]*</a>$','>Kiểm tra cuối khóa</a>',anchor)
    return anchor.replace('>Studio 13 môn</a>','>Studio đa cấp</a>')
   content=re.sub(r'<a\b[^>]*>[^<]*</a>',exam_link,content)
   return content
  s=re.sub(r'<nav\b[^>]*id="app-nav".*?</nav>',nav,s,count=1,flags=re.S)
  if s!=before:p.write_text(s)
 p=D/'sitemap.xml';s=p.read_text();url='https://ktzung.github.io/thcs-ai-nghe-an-2026/kiem-tra-cuoi-khoa/'
 if url not in s:s=s.replace('</urlset>','<url><loc>'+url+'</loc></url></urlset>');p.write_text(s)
 p=D/'data/catalog.js';s=p.read_text();rs=assignment(s,'COURSE_RESOURCES')[0];rs=[r for r in rs if r['id']!='course-assessment']
 rs.append({'id':'course-assessment','title':'Kiểm tra tổng kết 6 chuyên đề','description':'200 câu hỏi có giải thích và tham chiếu Web Slide; ôn tập mặc định 200 câu/lượt và bài thi có lưu kết quả.','kind':'Đánh giá & dữ liệu','themes':[],'links':[{'label':'Mở câu hỏi tổng kết','href':'kiem-tra-cuoi-khoa/','bytes':0}]});p.write_text(replace_assignment(s,'COURSE_RESOURCES',rs))
 from enforce_online_only import enforce
 enforce();print(json.dumps({'bank':len(source),'multipleChoice':len(questions),'modules':len(modules),'version':version}))
if __name__=='__main__':build()

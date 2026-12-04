#!/usr/bin/env python3
"""Hide resource-copy controls; preserve online viewers, learner work and admin exports."""
import hashlib,json,os,posixpath,re,shutil
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin,urlparse,unquote
ROOT=Path(__file__).resolve().parents[1];DOCS=ROOT/'docs';VERSION='20261204b'
PACKS=['resources/slides/Bai_giang_Web_THCS_2026.zip','resources/visual-web/Khong_gian_truc_quan_Web.zip','resources/subject-studio/Bo_san_pham_13_mon.zip','resources/subject-studio/Ngu_van_sang_tao.zip']
PRIVATE=Path(os.environ.get('LEARNING_PRIVATE_DIR',str(ROOT.parent/'THCS_AI_PEDAGOGY_TRAINING/11_LUU_TRU_RIENG/Ban_ngoai_tuyen')))

def resource_copy(href,filename='',page='index.html'):
 if re.search(r'\.(?:html?|zip|rar|7z|pptx?|pdf|docx?|xlsx?|md|txt|json|csv|svg|tex)$',filename,re.I):return True
 u=urlparse(urljoin('https://policy.local/'+page,href))
 if re.search(r'\.(?:zip|rar|7z|pptx?|pdf|docx?|xlsx?|md|txt|json|csv|svg|tex)$',u.path,re.I):return True
 if u.hostname!='policy.local':return False
 path=unquote(u.path).lstrip('/')
 if path.startswith('versions/'):return True
 if path=='hoc-lieu.html' and u.fragment=='tai-ve':return True
 return bool(re.match(r'(?:mon-hoc/|resources/(?:slides|visual-web|subject-studio|master-prompts)/)',path) and re.search(r'\.(?:zip|rar|7z|pptx?|pdf|docx?|xlsx?|md|txt|json|csv)$',path,re.I))

class Controls(HTMLParser):
 def __init__(self,text,page):
  super().__init__(convert_charrefs=False);self.text=text;self.page=page;self.edits=[];self.lines=[0]
  self.lines += [m.end() for m in re.finditer('\n',text)]
 def handle_starttag(self,tag,attrs):
  d=dict(attrs);classes=set((d.get('class') or '').split());block=bool(classes&{'app-download','download-section','download-choices','home-download','office-more'}) or d.get('id')=='tai-ve'
  if tag=='a' and 'download' in d:block=True
  if tag=='a' and 'download' in d and re.search(r'\.(?:html?|zip|rar|7z|pptx?|pdf|docx?|xlsx?|md|txt|json|csv|svg|tex)$',urlparse(urljoin('https://policy.local/'+self.page,d.get('href',''))).path,re.I):block=True
  if tag=='a':block|=resource_copy(d.get('href',''),d.get('download','') or '',self.page) or (d.get('href')=='#tai-ve' and 'data-library-mode' not in d)
  if not block or 'data-learning-download-hidden' in d:return
  raw=self.get_starttag_text();new=raw
  if tag=='a':new=re.sub(r'\s+(?:href|download)(?:\s*=\s*(?:"[^\"]*"|\x27[^\x27]*\x27|[^\s>]+))?(?=\s|/?>)','',new,flags=re.I)
  extra=' data-learning-download-hidden'+(' hidden' if 'hidden' not in d else '')
  new=new[:-1]+extra+'>';line,col=self.getpos();start=self.lines[line-1]+col;self.edits.append((start,start+len(raw),new))

def apply_page(path):
 page=path.relative_to(DOCS).as_posix();text=path.read_text();before=text
 text=re.sub(r'(<a\b[^>]*data-library-mode="downloads"[^>]*>).*?</a>',lambda m:re.sub(r'href="[^"]*"','href="#huong-dan"',m[1])+'Hướng dẫn</a>',text,flags=re.S)
 parser=Controls(text,page);parser.feed(text)
 for a,b,replacement in reversed(parser.edits):text=text[:a]+replacement+text[b:]
 text=re.sub(r'(assets/(?:gallery|workflows)\.js)(?:\?[^\"\'> ]*)?',r'\g<1>?v='+VERSION,text)
 base_match=re.search(r'<base\b[^>]*href=[\"\']([^\"\']+)',text,re.I)
 base_page=urlparse(urljoin('https://policy.local/'+page,base_match[1])).path.lstrip('/') if base_match else page
 base_dir=base_page if base_page.endswith('/') else posixpath.dirname(base_page)
 src=posixpath.relpath('assets/online-only.js',base_dir or '.')
 if page.startswith('versions/') and 'noindex' not in text:
  text=text.replace('</head>','<meta name=\"robots\" content=\"noindex\"></head>',1)
 css='<style data-online-policy>[data-learning-download-hidden]{display:none!important}</style>'
 injection=('' if 'data-online-policy' in text else css)+('' if 'online-only.js' in text else f'<script defer src="{src}?v={VERSION}"></script>')
 if injection:
  if '</head>' in text:text=text.replace('</head>',injection+'</head>',1)
  else:text=re.sub(r'(<html\b[^>]*>)',lambda m:m[1]+injection,text,count=1,flags=re.I)
 text=re.sub(r'(online-only\.js\?v=)[^\"\'> ]+',r'\g<1>'+VERSION,text)
 if text!=before:path.write_text(text);return True
 return False

def catalog():
 from promote_web_slides import assignment,replace_assignment
 p=DOCS/'data/catalog.js';text=p.read_text();resources=assignment(text,'COURSE_RESOURCES')[0];clean=[]
 for resource in resources:
  resource['links']=[link for link in resource['links'] if not resource_copy(link['href'])]
  if resource['links']:clean.append(resource)
 text=replace_assignment(text,'COURSE_RESOURCES',clean);p.write_text(text)

def enforce():
 changed=0
 for p in sorted(DOCS.rglob('*.html')):
  relative=p.relative_to(DOCS).as_posix()
  if relative.startswith('bai-giang/'):continue
  changed+=apply_page(p)
 catalog();withdrawn=[]
 for rel in PACKS:
  p=DOCS/rel
  if p.exists():
   backup=PRIVATE/p.name;backup.parent.mkdir(parents=True,exist_ok=True)
   digest=hashlib.sha256(p.read_bytes()).hexdigest()
   if backup.exists() and hashlib.sha256(backup.read_bytes()).hexdigest()!=digest:backup=backup.with_stem(backup.stem+'-'+digest[:12])
   shutil.copy2(p,backup)
   assert hashlib.sha256(p.read_bytes()).digest()==hashlib.sha256(backup.read_bytes()).digest()
   p.unlink();withdrawn.append(rel)
 print(json.dumps({'onlineOnly':True,'htmlUpdated':changed,'offlinePacksWithdrawn':withdrawn},ensure_ascii=False))
if __name__=='__main__':enforce()

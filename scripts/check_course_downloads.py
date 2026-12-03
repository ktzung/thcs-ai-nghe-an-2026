#!/usr/bin/env python3
"""Verify the instructor's Web-only slide sharing policy."""
import json
from pathlib import Path
from promote_web_slides import assignment
from enforce_online_only import PACKS,resource_copy
r=Path(__file__).resolve().parents[1];d=r/'docs'
s=(d/'data/catalog.js').read_text();modules=assignment(s,'COURSE_MODULES')[0];resources=assignment(s,'COURSE_RESOURCES')[0]
assert all(m.get('web') and not any(m.get(k) for k in ['downloads','pptx','pdf']) for m in modules)
for item in resources:
 if item['kind']=='Bài giảng':
  assert all(not any(x in link['href'] for x in ['.pptx','.pdf','web-20261203']) for link in item['links'])
assert not (d/'resources/slides/web-20261203').exists()
assert 'downloads.js' not in (d/'bai-giang/index.html').read_text()
assert 'primary-files' not in (d/'khoa-hoc.html').read_text()
assert all(not (d/rel).exists() for rel in PACKS)
assert all(not resource_copy(link['href']) for item in resources for link in item['links'])
active=[p for p in d.rglob('*.html') if not p.relative_to(d).as_posix().startswith(('versions/','bai-giang/'))]
assert all('online-only.js' in p.read_text() for p in active)
print(json.dumps({'passed':True,'sharing':'Web slides only','chapters':len(modules),'slideFileDownloadLinks':0,'currentOfficeExportsPublished':False,'offlinePacksPublished':False,'protectedWebPages':len(active)}))

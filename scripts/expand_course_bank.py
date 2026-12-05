#!/usr/bin/env python3
"""Reproduce the 200-question bank while preserving the historical 120-question source."""
from pathlib import Path
import json,collections
ROOT=Path(__file__).resolve().parents[1]
A=ROOT/'scripts/assessment'
base=json.loads((A/'course-questions-v4.json').read_text())
assert len(base)==120
rows=sum((json.loads((A/name).read_text()) for name in ['additions-200.json','additions-200-part2.json','additions-200-part3.json']),[])
assert len(rows)==80
assert collections.Counter(r[0] for r in rows)=={1:14,2:14,3:13,4:13,5:13,6:13}
refs=json.loads((A/'reference-map.json').read_text())
lookup={(r['module'],r['lesson']):r for r in refs}
chapters=json.loads((ROOT/'docs/bai-giang/assets/deck.js').read_text().split('=',1)[1].strip().removesuffix(';'))['chapters']
for question in base:
 if question['id']=='keyword':
  question.update(id='c200-concept-01',pool='final',text='Khả năng dùng công nghệ để học tập, làm việc hiệu quả, an toàn và có trách nhiệm được gọi là gì?',options=['Năng lực số','Tốc độ đánh máy','Số lượng tài khoản ứng dụng','Thời gian kết nối Internet'],wrongExplanations=['Tốc độ đánh máy là một kỹ năng riêng, chưa bao phủ năng lực số.','Số tài khoản không cho biết chất lượng thực hiện nhiệm vụ.','Thời gian kết nối chưa thể hiện khả năng sử dụng hiệu quả và có trách nhiệm.'])
  question.pop('answer',None)
counts=collections.Counter()
for m,lesson,text,options,explanation,wrong,example in rows:
 counts[m]+=1
 r=lookup[(m,lesson)]
 base.append({'id':'c200-m'+str(m)+'-'+str(counts[m]).zfill(2),'module':m,'pool':'final','difficulty':2,'text':text,'options':options,'explanation':explanation,'wrongExplanations':wrong,'example':example,'lessons':[{'module':m,'lesson':lesson}],'extraSources':[],'canonicalReferences':[{'module':m,'moduleTitle':chapters[m-1]['title'],'slideNumber':r['localSlide'],'slideTitle':r['title'],'href':r['href']}]})
assert len(base)==200 and len({q['id'] for q in base})==200
assert len({q['text'].strip() for q in base})==200
assert collections.Counter(q['module'] for q in base)=={1:34,2:34,3:33,4:33,5:33,6:33}
for q in base:
 assert len(q['options'])==len(set(q['options']))==4,q['id']
 assert len(q['wrongExplanations'])==3 and all(len(w)>15 for w in q['wrongExplanations']),q['id']
 assert all((ref['module'],ref['lesson']) in lookup for ref in q['lessons']),q['id']
(A/'course-questions.json').write_text(json.dumps(base,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'questions':len(base),'moduleCounts':dict(collections.Counter(q['module'] for q in base)),'explainedDistractors':sum(len(q['wrongExplanations']) for q in base)},ensure_ascii=False))

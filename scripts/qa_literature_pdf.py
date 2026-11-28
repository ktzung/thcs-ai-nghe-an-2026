"""Check the actual distributed PDFs, including paper versions of matching tasks."""
import json
import re
from pathlib import Path
from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / '.build/literature'
SITE = ROOT / 'docs/mon-hoc/ngu-van/sang-tao'
normalize = lambda text: re.sub(r'\s+', '', text).casefold()
resources = json.loads((OUT / 'resources.json').read_text())
rows, failures = [], []
for resource in resources:
    sample = resource['showcase']
    for edition in ['giao-vien', 'hoc-sinh']:
        file = SITE / resource['artifacts'][edition]['pdf']
        reader = PdfReader(file)
        pages = [page.extract_text() or '' for page in reader.pages]
        text = normalize('\n'.join(pages))
        row = dict(file=file.name, pages=len(pages), chars=[len(t.strip()) for t in pages])
        if not pages or any(len(t.strip()) < 15 for t in pages):
            failures.append(dict(file=file.name, reason='Empty PDF page'))
        if normalize(resource['id']) not in text:
            failures.append(dict(file=file.name, reason='Missing resource identity'))
        if edition == 'hoc-sinh' and normalize('Tham chiếu cho giáo viên') in text:
            failures.append(dict(file=file.name, reason='Teacher reference heading in student PDF'))
        if sample['type'] in ['matching', 'syntax', 'word-repair']:
            # Native select menus only print the selected item. A usable paper task
            # must retain every question and the complete bank of alternatives.
            for pair in sample.get('pairs', []):
                for key in ['left', 'right']:
                    if normalize(pair[key]) not in text:
                        failures.append(dict(file=file.name, reason='Missing matching '+key, text=pair[key]))
                if edition == 'giao-vien' and normalize(pair['reason']) not in text:
                    failures.append(dict(file=file.name, reason='Missing teacher explanation', text=pair['reason']))
        if sample['type'] == 'lexical':
            for word in sample.get('words', []):
                if normalize(word['term']) not in text or normalize(word['meaning']) not in text:
                    failures.append(dict(file=file.name, reason='Missing dictionary entry', text=word['term']))
        if sample['type'] == 'branch':
            for scene in sample.get('scenes', []):
                if normalize(scene['title']) not in text or normalize(scene['text']) not in text:
                    failures.append(dict(file=file.name, reason='Missing story branch', text=scene['title']))
        if sample['type'] == 'plan' and sample.get('sections'):
            if normalize(sample['sections'][0]['title']) not in normalize(pages[0]):
                failures.append(dict(file=file.name, reason='Plan first page has no working section'))
        rows.append(row)
report = dict(passed=not failures, files=len(rows), pages=sum(r['pages'] for r in rows),
              blankPages=[dict(file=r['file'], page=i+1) for r in rows for i, n in enumerate(r['chars']) if n < 15],
              failures=failures, rows=rows)
(OUT / 'pdf-inspection.json').write_text(json.dumps(report, ensure_ascii=False, indent=2))
print(json.dumps({k: v for k, v in report.items() if k != 'rows'}, ensure_ascii=False))
raise SystemExit(0 if report['passed'] else 1)

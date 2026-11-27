"""Render final Office samples through the bundled canonical document renderer."""
import argparse,concurrent.futures,json,os,shutil,subprocess,sys
from pathlib import Path
from pypdf import PdfReader
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
BUILD=ROOT/'.build/office'
RENDER=Path(os.environ['DOCUMENTS_SKILL_DIR'])/'render_docx.py'
def render(p):
    slug=p.parents[2].name;kind=p.stem;q=BUILD/'qa'/slug/kind;q.mkdir(parents=True,exist_ok=True)
    pdf=q/(kind+'.pdf')
    if not pdf.exists() or pdf.stat().st_mtime<p.stat().st_mtime:
        result=subprocess.run([sys.executable,str(RENDER),str(p),'--output_dir',str(q),'--emit_pdf','--dpi','110'],capture_output=True,text=True)
        (q/'render.log').write_text(result.stdout+result.stderr)
        if result.returncode:raise RuntimeError(f'{slug}/{kind}: '+result.stdout[-500:]+result.stderr[-500:])
    reader=PdfReader(pdf);pages=len(reader.pages)
    if not pages or any(not page.extract_text().strip() for page in reader.pages):raise ValueError(f'Empty pages {p}')
    shutil.copyfile(pdf,p.with_suffix('.pdf'))
    preview=p.parent/'xem-truoc'/kind;preview.mkdir(parents=True,exist_ok=True)
    for old in preview.glob('*.webp'):
        if int(old.stem)>pages:old.unlink()
    for old in q.glob('page-*.png'):
        if int(old.stem.split('-')[-1])>pages:old.unlink()
    for i in range(1,pages+1):
        im=Image.open(q/f'page-{i}.png').convert('RGB');im.thumbnail((1280,1600));im.save(preview/f'{i:02d}.webp','WEBP',quality=84)
    print(f'{slug}/{kind}: {pages} pages',flush=True)
    return dict(subject=slug,kind=kind,pages=pages,pdf=str(p.with_suffix('.pdf').relative_to(ROOT)))
def main():
    ap=argparse.ArgumentParser();ap.add_argument('--subject');ap.add_argument('--type',choices=['docx','pptx']);args=ap.parse_args()
    files=sorted((ROOT/'docs/mon-hoc').glob('*/tai-lieu/v1/*'))
    files=[p for p in files if p.suffix in ['.docx','.pptx'] and (not args.subject or p.parents[2].name==args.subject) and (not args.type or p.suffix=='.'+args.type)]
    with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:results=list(pool.map(render,files))
    (BUILD/f'render-{args.subject or "all"}-{args.type or "all"}.json').write_text(json.dumps(results,ensure_ascii=False,indent=2))
    print('Rendered',len(results),'files;',sum(x['pages'] for x in results),'pages')
if __name__=='__main__':main()

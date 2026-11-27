"""Demo agent theo quy tắc. Mặc định chỉ xem trước, không sửa học liệu."""
from pathlib import Path
import argparse,json,sys

def plan(root,records):
    root=Path(root).resolve();seen=set();out=[]
    for r in records:
        if not {'id','subject','grade','filename'}<=r.keys():raise ValueError('Thiếu trường bắt buộc')
        if r['id'] in seen:raise ValueError('ID trùng: '+r['id'])
        seen.add(r['id'])
        if type(r['grade']) is not int or r['grade'] not in range(6,10):raise ValueError('Lớp phải là số nguyên 6–9')
        if not isinstance(r['subject'],str) or not r['subject'].strip():raise ValueError('Thiếu môn học')
        rel=Path(r['filename'])
        if rel.is_absolute() or '..' in rel.parts:raise ValueError('Đường dẫn không hợp lệ')
        target=(root/rel).resolve()
        if not target.is_relative_to(root):raise ValueError('Đường dẫn ra ngoài kho')
        if not target.is_file():raise ValueError('Tệp không tồn tại: '+r['filename'])
        out.append({**r,'action':'INDEX_ONLY','bytes':target.stat().st_size})
    return out

def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('--root',type=Path,default=Path(__file__).parent);p.add_argument('--manifest',type=Path);p.add_argument('--write-report',type=Path);a=p.parse_args()
    source=a.manifest or a.root/'manifest.json'
    result={'mode':'REPORT' if a.write_report else 'DRY_RUN','records':plan(a.root,json.loads(source.read_text(encoding='utf-8'))),'mutates_source_files':False,'uses_network':False,'uses_llm':False}
    text=json.dumps(result,ensure_ascii=False,indent=2)
    if a.write_report:
        dest=a.write_report
        # Exclusive creation also refuses existing symlinks. It cannot overwrite a source file.
        with dest.open('x',encoding='utf-8') as f:f.write(text+'\n')
    print(text)

if __name__=='__main__':
    try:main()
    except (ValueError,OSError,KeyError,TypeError,json.JSONDecodeError) as e:print('LỖI: '+str(e),file=sys.stderr);sys.exit(2)

"""Create editable Word samples and authoring data for 13 subject slide decks."""
import argparse,json,re,sys
from pathlib import Path
from docx import Document
from docx.shared import Cm,Pt,RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT,WD_CELL_VERTICAL_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from subject_content import SUBJECTS
from subject_workflows import sample,QUIZZES,EXAM_INPUTS,WEAK,SPECIAL
from office_content import RESPONSES,TABLES

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'docs/mon-hoc'
BUILD=ROOT/'.build/office'
TITLES={'giao-an':'Kế hoạch bài dạy','tro-choi':'Bộ thẻ trò chơi','de-hoc-sinh':'Phiếu kiểm tra học sinh','dap-an-rubric':'Đáp án và rubric giảng viên','phan-hoi':'Phản hồi và phân hóa','sang-kien':'Đề cương sáng kiến'}
JOB_IDS={'giao-an':'giao-an','tro-choi':'tro-choi','de-hoc-sinh':'kiem-tra','dap-an-rubric':'kiem-tra','phan-hoi':'phan-hoi','sang-kien':'sang-kien'}

def clean(v):return re.sub(r'\s+',' ',v.replace('$','')).strip()
def heading(v):return re.sub(r'[^\w\s]',' ',v,flags=re.U).strip()

def native_equation(p,expr):
    math=OxmlElement('m:oMath');run=OxmlElement('m:r');t=OxmlElement('m:t');t.text=expr;run.append(t);math.append(run);p._p.append(math)

def text(doc,value,style=None):
    p=doc.add_paragraph(style=style)
    for i,part in enumerate(re.split(r'\$([^$]+)\$',value)):
        if i%2:native_equation(p,part)
        elif part:p.add_run(part)
    return p

def table(doc,rows,widths=None):
    t=doc.add_table(rows=1,cols=len(rows[0]));t.alignment=WD_TABLE_ALIGNMENT.CENTER;t.autofit=False
    if not widths:widths=[17/len(rows[0])]*len(rows[0])
    for i,w in enumerate(widths):t.columns[i].width=Cm(w)
    for ri,values in enumerate(rows):
        cells=t.rows[0].cells if ri==0 else t.add_row().cells
        for ci,v in enumerate(values):
            cell=cells[ci];cell.width=Cm(widths[ci]);cell.vertical_alignment=WD_CELL_VERTICAL_ALIGNMENT.CENTER
            tcPr=cell._tc.get_or_add_tcPr();b=OxmlElement('w:tcBorders')
            for side in ['top','left','bottom','right']:
                el=OxmlElement('w:'+side);el.set(qn('w:val'),'single');el.set(qn('w:sz'),'4');el.set(qn('w:color'),'D9D9D9');b.append(el)
            tcPr.append(b);mar=OxmlElement('w:tcMar')
            for side in ['top','left','bottom','right']:
                el=OxmlElement('w:'+side);el.set(qn('w:w'),'105');el.set(qn('w:type'),'dxa');mar.append(el)
            tcPr.append(mar)
            sh=OxmlElement('w:shd');sh.set(qn('w:fill'),'153553' if ri==0 else ('F0F5F8' if ri%2==0 else 'FFFFFF'));tcPr.append(sh)
            p=cell.paragraphs[0];p.paragraph_format.space_after=Pt(3);p.paragraph_format.space_before=Pt(3);p.paragraph_format.line_spacing=1.1
            p.alignment=WD_ALIGN_PARAGRAPH.LEFT
            p.paragraph_format.keep_with_next=ri<len(rows)-1
            r=p.add_run(str(v));r.font.name='Arial';r.font.size=Pt(10.5);r.bold=ri==0;r.font.color.rgb=RGBColor.from_string('FFFFFF' if ri==0 else '000000')
        pr=t.rows[ri]._tr.get_or_add_trPr();cant=OxmlElement('w:cantSplit');pr.append(cant)
        if ri==0:pr.append(OxmlElement('w:tblHeader'))
    doc.add_paragraph().paragraph_format.space_after=Pt(2)
    return t

def setup(s,kind):
    doc=Document();sec=doc.sections[0];sec.page_width=Cm(21);sec.page_height=Cm(29.7);sec.top_margin=Cm(1.8);sec.bottom_margin=Cm(1.8);sec.left_margin=Cm(2);sec.right_margin=Cm(2);sec.header_distance=Cm(.7);sec.footer_distance=Cm(.7)
    for name in ['Normal','Title','Subtitle','Heading 1','Heading 2','Heading 3','List Bullet','List Number']:
        st=doc.styles[name];st.font.name='Arial';st.font.color.rgb=RGBColor(0,0,0)
        st.element.get_or_add_rPr().rFonts.set(qn('w:hAnsi'),'Arial');st.element.get_or_add_rPr().rFonts.set(qn('w:ascii'),'Arial')
        st.paragraph_format.space_after=Pt(6);st.paragraph_format.line_spacing=1.13
    for st in doc.styles:
        for b in list(st.element.iter(qn('w:pBdr'))):b.getparent().remove(b)
    doc.styles['Normal'].font.size=Pt(11)
    if kind=='sang-kien':
        doc.styles['Normal'].paragraph_format.space_after=Pt(4)
        doc.styles['Normal'].paragraph_format.line_spacing=1.08
    doc.styles['Title'].font.size=Pt(22);doc.styles['Title'].font.bold=True;doc.styles['Title'].paragraph_format.space_after=Pt(12)
    for name,size in [('Heading 1',14),('Heading 2',12),('Heading 3',11.5)]:
        st=doc.styles[name];st.font.size=Pt(size);st.font.bold=True;st.paragraph_format.space_before=Pt(13);st.paragraph_format.space_after=Pt(6);st.paragraph_format.keep_with_next=True
    hp=sec.header.paragraphs[0];hp.text='HỌC LIỆU MẪU THCS NGHỆ AN 2026';hp.runs[0].font.size=Pt(8);hp.runs[0].font.color.rgb=RGBColor(0,0,0)
    fp=sec.footer.paragraphs[0];fp.alignment=WD_ALIGN_PARAGRAPH.RIGHT;fr=fp.add_run(s['name']+'  |  Trang ');fr.font.size=Pt(8)
    fld=OxmlElement('w:fldSimple');fld.set(qn('w:instr'),'PAGE');fp._p.append(fld)
    doc.core_properties.author='Học liệu THCS Nghệ An 2026';doc.core_properties.title=TITLES[kind]+' môn '+s['name'];doc.core_properties.subject=s['product'];doc.core_properties.keywords='THCS, sản phẩm mẫu, '+s['name'];doc.core_properties.comments='Tài liệu biên soạn mẫu để giáo viên chỉnh sửa và thẩm định.'
    text(doc,heading(TITLES[kind]+' môn '+s['name']),'Title')
    text(doc,s['product'])
    if kind=='de-hoc-sinh':
        text(doc,'Phiếu thực hành kiểm tra minh họa thang 10 điểm. Đọc dữ kiện, hoàn thành sáu câu và giải thích bằng chứng. Thời lượng do giáo viên điều chỉnh theo lớp. Có thể viết vào phiếu hoặc giấy kèm theo.')
        text(doc,'Họ tên học sinh hoặc nhóm   ____________________    Ngày   ____________________')
    else:
        text(doc,'Bản mẫu dùng để chuẩn bị và tổ chức hoạt động học tập. Giáo viên có thể sửa trực tiếp nội dung, bảng và tiêu chí trước khi áp dụng. Mục tiêu và khối lớp cần đối chiếu bài đang dạy.')
        text(doc,s['level']+'   |   Bài học gốc '+str(s['minutes'])+' phút')
    if s['slug']=='toan':
        p=doc.add_paragraph();native_equation(p,'A = 12 + 5x');p.add_run('    ');native_equation(p,'B = 24 + 3x')
    return doc

def markdown(doc,v):
    for line in v.splitlines():
        line=line.strip()
        if not line:continue
        if line.startswith('# '):continue
        if line.startswith('### '):text(doc,heading(line[4:]),'Heading 2')
        elif line.startswith('## '):text(doc,heading(line[3:]),'Heading 1')
        elif line.startswith('- '):text(doc,line[2:],'List Bullet')
        else:
            p=text(doc,line)
            if line.startswith('Giáo viên:'):p.paragraph_format.keep_with_next=True

def references(doc,s):
    text(doc,'Nguồn và điều kiện sử dụng','Heading 1')
    if s['sources']:
        for label,url in s['sources']:text(doc,label+'\n'+url)
    else:text(doc,'Ngữ liệu, tình huống và dữ liệu mẫu do bộ học liệu tự biên soạn. Không chứa dữ liệu học sinh thật.')
    text(doc,'Dữ liệu giả định được ghi rõ. '+s['check'])
    text(doc,'Chuyên trang và Master Prompt\nhttps://ktzung.github.io/thcs-ai-nghe-an-2026/mon-hoc/'+s['slug']+'/')

def rubric(doc,s):
    text(doc,'Rubric quan sát sản phẩm','Heading 1')
    rows=[['Tiêu chí','Cần hỗ trợ','Đạt','Vững']]
    for c in s['criteria']:
        rows.append([c,'Chưa có minh chứng phù hợp hoặc còn lỗi trọng tâm.','Thể hiện đúng yêu cầu và chỉ ra được minh chứng trong bài.','Giải thích có căn cứ, tự kiểm tra hoặc sửa khi điều kiện thay đổi.'])
    table(doc,rows,[4.5,4.1,4.2,4.2])
    text(doc,'Ghi nhận từng tiêu chí bằng minh chứng quan sát. Rubric định hướng phản hồi, không tự quy thành nhãn năng lực hay điểm kiểm tra khi chưa có quy định chấm cụ thể.')

def create(s,kind):
    doc=setup(s,kind)
    if kind in ['giao-an','phan-hoi','sang-kien']:
        content=sample(s,kind)
        if kind=='giao-an':
            content=content[content.index('## Mục tiêu'):]
            old='Học sinh: ghi dự đoán, thực hiện phần việc và để lại minh chứng. Giáo viên thu một mẫu để hỏi lại lý do.'
            actions=[
                'Học sinh: trả lời riêng câu hỏi “'+s['questions'][0]+'” rồi trao đổi theo cặp. Minh chứng là dự đoán kèm một lý do.',
                'Học sinh: '+s['worksheet'][0]+' Ghi cách thao tác hoặc ngữ liệu đã chọn để nhóm khác kiểm tra được.',
                'Học sinh: '+s['worksheet'][1]+' Trao đổi hai cách giải thích và chỉ ra điều còn thiếu căn cứ.',
                'Học sinh: '+s['worksheet'][2]+' Nộp phiếu cùng một ghi chú đã sửa gì, vì sao.']
            for action in actions:content=content.replace(old,action,1)
        markdown(doc,content)
        if kind=='giao-an':
            text(doc,'Bảng dữ kiện hoặc minh chứng tham chiếu','Heading 1');table(doc,TABLES[s['slug']]);rubric(doc,s)
        elif kind=='phan-hoi':
            text(doc,'Minh chứng sau sửa tham khảo','Heading 1')
            for i,v in enumerate(RESPONSES[s['slug']],1):text(doc,str(i)+'. '+v)
        else:
            text(doc,'Phiếu thu minh chứng để sử dụng khi triển khai','Heading 1')
            table(doc,[['Thời điểm','Công cụ','Điều ghi nhận','Trạng thái'],['Trước hoạt động','Nhiệm vụ tương đương','Tiêu chí và bài làm theo mã ẩn danh','Chưa thu thập'],['Trong hoạt động','Nhật ký quan sát','Thời gian, mức hỗ trợ, điều kiện','Chưa thu thập'],['Sau sửa và chuyển giao','Bài làm và rubric','Minh chứng theo cùng tiêu chí','Chưa thu thập']],[3,4,6.7,3.3])
    elif kind=='de-hoc-sinh':
        text(doc,'Ngữ liệu và dữ kiện','Heading 1');text(doc,EXAM_INPUTS[s['slug']])
        text(doc,'Phần lựa chọn 3 điểm','Heading 1')
        for i,(q,opts,_,__) in enumerate(QUIZZES[s['slug']],1):
            p=text(doc,f'Câu {i}  1 điểm\n{q}');p.paragraph_format.keep_with_next=True
            for j,o in enumerate(opts):
                p=text(doc,chr(65+j)+'. '+o);p.paragraph_format.left_indent=Cm(.4);p.paragraph_format.keep_with_next=j<len(opts)-1
        doc.add_page_break();text(doc,'Phần tự luận hoặc thực hành 7 điểm','Heading 1')
        for i,(v,points) in enumerate(zip(s['worksheet'],[2,2,3]),4):
            text(doc,f'Câu {i}  {points} điểm','Heading 2');text(doc,v)
            for _ in range(3):text(doc,'________________________________________________________________________')
    elif kind=='dap-an-rubric':
        text(doc,'Phần lựa chọn 3 điểm','Heading 1')
        rows=[['Câu','Đáp án','Giải thích']]+[[str(i),chr(65+a),why] for i,(_,__,a,why) in enumerate(QUIZZES[s['slug']],1)]
        table(doc,rows,[1.2,1.7,14.1])
        text(doc,'Phần tự luận hoặc thực hành 7 điểm','Heading 1')
        for i,(q,v,points) in enumerate(zip(s['worksheet'],RESPONSES[s['slug']],[2,2,3]),4):
            text(doc,f'Câu {i}  {points} điểm','Heading 2')
            text(doc,q).paragraph_format.keep_with_next=True
            text(doc,v).paragraph_format.keep_with_next=True
            text(doc,'Chấm từng phần: '+('1 điểm cho minh chứng hoặc thao tác phù hợp, 1 điểm cho giải thích có căn cứ.' if points==2 else '1 điểm cho kết luận hoặc đề xuất, 1 điểm cho lý do, 1 điểm cho điều kiện hoặc cách tự kiểm tra.'))
        rubric(doc,s)
        text(doc,'Chấp nhận cách làm và cách diễn đạt khác nếu đúng kiến thức, đáp ứng nhiệm vụ và có căn cứ. Các đoạn tham khảo không phải đáp án duy nhất cho nhiệm vụ mở.')
    else:
        text(doc,'Mục đích và cách tổ chức','Heading 1');text(doc,'Luyện quyết định có lý do trong chủ đề của môn. Nhóm 3–4 người đổi vai đọc, chọn và yêu cầu bằng chứng. Mỗi thẻ có 1 điểm lựa chọn và 1 điểm giải thích, chỉ dùng trong trò chơi. Thời gian gợi ý 10–12 phút.')
        text(doc,'Thẻ phát cho nhóm','Heading 1')
        for i,(q,opts,_,__) in enumerate(QUIZZES[s['slug']],1):
            text(doc,'Thẻ '+str(i),'Heading 2');text(doc,q)
            for j,o in enumerate(opts):text(doc,chr(65+j)+'. '+o)
            text(doc,'Lý do nhóm chọn   _____________________________________________________')
        doc.add_page_break();text(doc,'Phần người điều phối','Heading 1')
        for i,(_,__,a,why) in enumerate(QUIZZES[s['slug']],1):text(doc,f'Thẻ {i}: {chr(65+a)}. '+why)
        text(doc,'Lượt chuyển giao','Heading 1');text(doc,'Nhóm tự tạo một thẻ mới từ câu hỏi: '+s['questions'][2]+' Nhóm khác thử và giải thích. Người điều phối kiểm tra kiến thức, độ rõ và phương án nhiễu trước khi dùng.')
    if kind!='de-hoc-sinh':references(doc,s)
    return doc

def main():
    parser=argparse.ArgumentParser();parser.add_argument('--subject');parser.add_argument('--kind',choices=list(TITLES));args=parser.parse_args();BUILD.mkdir(parents=True,exist_ok=True)
    selected=[s for s in SUBJECTS if not args.subject or s['slug']==args.subject]
    records=[]
    for s in selected:
        d=OUT/s['slug']/'tai-lieu/v1';d.mkdir(parents=True,exist_ok=True)
        for kind in TITLES:
            if args.kind and kind!=args.kind:continue
            target=d/(kind+'.docx');create(s,kind).save(target)
            records.append(dict(subject=s['slug'],kind=kind,job=JOB_IDS[kind],label=TITLES[kind],path=str(target.relative_to(ROOT))))
    (BUILD/'documents.json').write_text(json.dumps(records,ensure_ascii=False,indent=2))
    (BUILD/'subjects.json').write_text(json.dumps([dict(**s,table=TABLES[s['slug']],responses=RESPONSES[s['slug']],quiz=QUIZZES[s['slug']],weak=WEAK[s['slug']],examInput=EXAM_INPUTS[s['slug']]) for s in selected],ensure_ascii=False,indent=2))
    print('Built',len(records),'editable DOCX files for',len(selected),'subjects.')

if __name__=='__main__':main()

"""Small constructors that keep authored resource files compact."""
LEVEL_LABELS=['Cần hỗ trợ','Đang phát triển','Đạt','Vượt yêu cầu']
def crit(name,weight,d0,d1,d2,d3):
    return {'name':name,'weight':weight,'levels':[{'label':l,'desc':d} for l,d in zip(LEVEL_LABELS,[d0,d1,d2,d3])]}
def ch(label,next,feedback,tone='ok'):
    return {'label':label,'next':next,'feedback':feedback,'tone':tone}
def end(text,lesson,title='Kết thúc tình huống'):
    return {'text':text,'title':title,'lesson':lesson,'choices':[]}
STAGE_ALL=['Khởi động','Hình thành kiến thức','Khám phá','Luyện tập','Vận dụng','Mở rộng','Củng cố','Đánh giá']

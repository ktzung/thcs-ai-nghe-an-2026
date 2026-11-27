import fs from 'node:fs/promises';
import path from 'node:path';
import {Presentation,PresentationFile} from '@oai/artifact-tool';
const root=path.resolve(process.argv[2]||'.');
const build=path.join(root,'.build/v51');
await fs.mkdir(build,{recursive:true});
let lecturer={};try{lecturer=JSON.parse(await fs.readFile(path.join(build,'lecturer.json'),'utf8'));}catch{}
const draft=!lecturer.name;
const name=draft?'[Thông tin giảng viên đang chờ xác nhận]':[lecturer.title,lecturer.name].filter(Boolean).join(' ');
const affiliation=lecturer.affiliation||'';
const fullTitle='PHÁT TRIỂN NĂNG LỰC SỐ\nVÀ SƯ PHẠM SỐ THÍCH ỨNG\nDÀNH CHO GIÁO VIÊN THCS\nTRONG THỜI ĐẠI TRÍ TUỆ NHÂN TẠO';
const modules=[['main','', 'classroom'],['CD01','Khung năng lực số\nvà chuyển đổi số','cd01_01'],['CD02','An toàn mạng, đạo đức\nvà tri thức có nguồn','sift'],['CD03','Sư phạm số thích ứng\nvà thiết kế bài dạy','cd03_07'],['CD04','Thiết kế học liệu\nđa phương tiện','multimedia'],['CD05','Đánh giá, phản hồi\nvà trợ lý chuyên biệt','assessment'],['CD06','Quản trị và cộng đồng\nhọc tập chuyên môn','plc']];
const p=Presentation.create({slideSize:{width:1600,height:900}});
const geometry=[];
function text(s,name,t,x,y,w,h,size,color='#17243A',bold=false){const q=s.shapes.add({geometry:'textbox',name,position:{left:x,top:y,width:w,height:h},fill:'none',line:{fill:'none',width:0}});q.text=t;q.text.style={typeface:'Be Vietnam Pro',fontSize:size,color,bold,verticalAlignment:'top',wrap:'square'};q.text.insets=0;geometry.push({slide:s.id,name,text:t,x,y,w,h,size});return q;}
for(let i=0;i<modules.length;i++){
 const [id,title,image]=modules[i],s=p.slides.add();s.background.fill='#FAF8F3';
 const bytes=new Uint8Array(await fs.readFile(path.join(path.dirname(root),'THCS_AI_PEDAGOGY_UPGRADED_V5/05_SOURCE/Visuals',image+'.jpg')));
 s.images.add({blob:bytes,contentType:'image/jpeg',alt:'Minh họa AI hư cấu cho khóa bồi dưỡng giáo viên THCS',fit:'cover',position:{left:1040,top:0,width:560,height:840}});
 text(s,'context','BỒI DƯỠNG GIÁO VIÊN THCS',66,50,920,42,23,'#0756B8',true);
 if(id==='main'){
  text(s,'course-title',fullTitle,65,145,930,310,48,'#073B83',true);
  text(s,'course-duration','03 ngày tập huấn   /   06 buổi   /   24 tiết',66,493,925,45,27,'#526176');
 }else{
  text(s,'course-title',fullTitle,66,116,940,150,27,'#526176');
  text(s,'chapter-label','CHUYÊN ĐỀ '+id.slice(2),66,310,925,40,24,'#168B85',true);
  text(s,'chapter-title',title,65,368,925,165,52,'#073B83',true);
 }
 text(s,'lecturer-label','GIẢNG VIÊN',66,586,925,30,20,'#526176',true);
 text(s,'lecturer-name',name,65,633,930,58,draft?30:37,'#17243A',true);
 if(affiliation)text(s,'lecturer-affiliation',affiliation,66,705,925,80,26,'#526176');
 if(lecturer.email)text(s,'lecturer-email',lecturer.email,66,799,925,36,22,'#0756B8');
 text(s,'edition','NGHỆ AN 2026   /   BẢN V5.1',66,856,925,28,18,'#526176');
 text(s,'image-disclosure','Minh họa AI · nhân vật hư cấu',1062,858,510,28,17,'#526176');
 s.speakerNotes.text='Tên khóa học và thời lượng theo yêu cầu khóa tập huấn. Thông tin giảng viên do người dùng xác nhận. Hình minh họa từ bộ học liệu V5, tạo bằng AI, không phải ảnh giảng viên hay sự kiện thật. V5.1 bổ sung trang tiêu đề, giữ nội dung bài giảng V5.';
 await fs.writeFile(path.join(build,id+'-cover.png'),new Uint8Array(await(await p.export({slide:s,format:'png',scale:1})).arrayBuffer()));
}
await(await PresentationFile.exportPptx(p)).save(path.join(build,'covers-candidate.pptx'));
await fs.writeFile(path.join(build,'cover-geometry.json'),JSON.stringify({draft,geometry},null,2));
console.log(JSON.stringify({covers:7,draft}));

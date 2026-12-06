import {readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath,pathToFileURL} from 'node:url';
import path from 'node:path';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const start='<!--QUESTION-BANK-ASSIGNMENT:START-->',end='<!--QUESTION-BANK-ASSIGNMENT:END-->';
export async function integrateQuestionBankAssignment(){
 const dir=path.join(root,'docs/de-thi');
 const shell=await readFile(path.join(root,'docs/mon-hoc/index.html'),'utf8');
 const header=shell.match(/<header class="app-header">[\s\S]*?<\/header>/)?.[0]?.replace('href="../mon-hoc/" aria-current="page"','href="../mon-hoc/"');
 const footer=shell.match(/<footer class="app-footer">[\s\S]*?<\/footer>/)?.[0];
 if(!header||!footer)throw Error('Shared course shell missing');
 const source=await readFile(path.join(root,'scripts/de-thi/question-bank-assignment.html'),'utf8');
 await writeFile(path.join(dir,'ngan-hang-cau-hoi.html'),source.replace('@@HEADER@@',header).replace('@@FOOTER@@',footer));
 let index=await readFile(path.join(dir,'index.html'),'utf8');
 index=index.replace(/<!--QUESTION-BANK-ASSIGNMENT:START-->[\s\S]*?<!--QUESTION-BANK-ASSIGNMENT:END-->/g,'');
 const feature=start+'<section class="exam-section" aria-label="Đề thực hành ứng dụng ngân hàng câu hỏi"><div class="note"><p class="eyebrow">ĐỀ D · DÙNG CHUNG CHO CÁC MÔN VÀ CẤP HỌC</p><h2>Xây dựng ứng dụng ngân hàng câu hỏi và sinh đề thi</h2><p>Quản lý trắc nghiệm, tự luận; ma trận và nhiều mã đề; quốc hiệu/tiêu ngữ động; sản phẩm có PDF, DOCX và luồng in. Ứng dụng mẫu có 180 câu / 6 kho, xuất PDF/DOCX/ZIP, in và sao lưu. Có 5 prompt mẫu cùng thang chấm 100 điểm.</p><a class="btn primary" href="../ngan-hang-cau-hoi/">Mở ứng dụng mẫu hoàn chỉnh</a> <a class="btn" href="ngan-hang-cau-hoi.html">Đề D, quy trình và prompt</a></div></section>'+end;
 const hero=index.indexOf('</header>',index.indexOf('<header class="exam-hero">'));
 if(hero<0)throw Error('Practical assignment landing hero missing');
 index=index.slice(0,hero+9)+feature+index.slice(hero+9);
 await writeFile(path.join(dir,'index.html'),index);
 console.log(JSON.stringify({assignment:'D',prompts:5,bankDemo:12,page:'de-thi/ngan-hang-cau-hoi.html'}));
}
if(process.argv[1]&&pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url)await integrateQuestionBankAssignment();

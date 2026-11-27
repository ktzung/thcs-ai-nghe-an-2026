import fs from 'node:fs/promises';import {createHash} from 'node:crypto';import path from 'node:path';import {pathToFileURL} from 'node:url';
const root=path.resolve(process.argv[2]||'.'),B=path.join(root,'.build/v51'),out=path.join(path.dirname(root),'THCS_AI_PEDAGOGY_V5_1/02_PRESENTATIONS');
const skill=process.env.PRESENTATIONS_SKILL_DIR;if(!skill)throw Error('PRESENTATIONS_SKILL_DIR is required');
const {finalizePresentation}=await import(pathToFileURL(path.join(skill,'container_tools/artifact_tool_utils.mjs')).href);
const S=JSON.parse(await fs.readFile(path.join(path.dirname(root),'.slides_v5_build/slides.json'),'utf8')),T=JSON.parse(await fs.readFile(path.join(path.dirname(root),'.slides_v5_build/tables.json'),'utf8'));
const referencePath=path.join(path.dirname(root),'THCS_AI_PEDAGOGY_UPGRADED_V5/02_PRESENTATIONS/Bai_giang_Tong_hop_Nang_cap_V5.pptx'),referenceSha256=createHash('sha256').update(await fs.readFile(referencePath)).digest('hex');
const lecturer=JSON.parse(await fs.readFile(path.join(B,'lecturer.json'),'utf8'));if(!lecturer.name)throw Error('Lecturer confirmation is required');
await fs.mkdir(out,{recursive:true});
for(const id of ['main','CD01','CD02','CD03','CD04','CD05','CD06']){
 const rows=id==='main'?S:S.filter(s=>s.module===id),tables=rows.flatMap((s,i)=>T.includes(s.number)?[i+1+(id==='main'?0:1)]:[]),count=rows.length+(id==='main'?0:1),name=id==='main'?'Bai_giang_Tong_hop_V5_1.pptx':id+'_V5_1.pptx';
 const result=await finalizePresentation({workspaceDir:path.dirname(root),candidatePath:path.join(B,'candidate-'+name),finalPath:path.join(out,name),pythonExecutable:process.env.RUNTIME_PYTHON||'python3',integrityValidatorPath:path.join(skill,'container_tools/inspect_presentation_package_integrity.py'),layoutValidatorPath:path.join(skill,'container_tools/inspect_presentation_layout_geometry.py'),layoutArgs:['--expected-slide-size-emu','15240000,8572500','--validate-bullet-geometry','--validate-heading-fit',...tables.flatMap(n=>['--require-native-table-slide',String(n)])],explicitTotalSlideCount:count,requiredNativeTableOwnerSlides:tables,fontPolicy:{basis:'reference',families:['Be Vietnam Pro'],referencePath,referenceSha256},verifyArtifactToolImport:true,receiptPath:path.join(B,id+'.validation.json')});console.log('Finalized',id,count,result.finalSha256);
}

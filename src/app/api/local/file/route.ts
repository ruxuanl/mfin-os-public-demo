import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
export async function GET(request:Request){
 const storagePath=new URL(request.url).searchParams.get('path');
 const db=JSON.parse(await readFile(join(process.cwd(),'local-data/db.json'),'utf8'));
 if(!storagePath||!db.resume_versions.some((r:{storage_path:string})=>r.storage_path===storagePath)||storagePath.includes('..')||!/^local\/[a-zA-Z0-9_.-]+\.pdf$/.test(storagePath))return new Response('Not found',{status:404});
 const bytes=await readFile(join(process.cwd(),'local-data/files',storagePath));
 return new Response(bytes,{headers:{'content-type':'application/pdf','content-disposition':'inline; filename="resume.pdf"'}});
}

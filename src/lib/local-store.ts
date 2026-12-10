/* eslint-disable @typescript-eslint/no-explicit-any */
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {queryPublicOpportunities,searchPublicWorkspace} from '@/lib/search/public-search';
const file=()=>join(process.cwd(),'local-data/db.json');
const profile=()=>JSON.parse(readFileSync(join(process.cwd(),'local-data/profile.json'),'utf8'));
const read=()=>JSON.parse(readFileSync(file(),'utf8')) as Record<string,any[]>;
const result=(data:any,error:any=null,count?:number)=>({data,error,count});
class Query {
 table:string; tests:((r:any)=>boolean)[]=[]; orders:{key:string;asc:boolean}[]=[]; start=0; end=Infinity; one=false; head=false; op='read'; payload:any; private memo?:Promise<any>;
 constructor(table:string){this.table=table;}
 select(_columns='*',options:any={}){void _columns;this.head=!!options.head;return this;}
 eq(k:string,v:any){this.tests.push(r=>r[k]===v);return this;}
 neq(k:string,v:any){this.tests.push(r=>r[k]!==v);return this;}
 is(k:string,v:any){this.tests.push(r=>v===null?r[k]==null:r[k]===v);return this;}
 in(k:string,v:any[]){this.tests.push(r=>v.includes(r[k]));return this;}
 not(k:string,op:string,v:any){this.tests.push(r=>op==='is'?r[k]!=v:op==='in'?!String(v).replace(/[()]/g,'').split(',').includes(r[k]):!String(r[k]||'').startsWith(String(v).replace(/%$/,'')));return this;}
 gte(k:string,v:any){this.tests.push(r=>r[k]>=v);return this;}
 lte(k:string,v:any){this.tests.push(r=>r[k]<=v);return this;}
 gt(k:string,v:any){this.tests.push(r=>r[k]>v);return this;}
 lt(k:string,v:any){this.tests.push(r=>r[k]<v);return this;}
 ilike(k:string,v:string){const s=v.replaceAll('%','').replaceAll('\\','').toLowerCase();this.tests.push(r=>String(r[k]??'').toLowerCase().includes(s));return this;}
 or(spec:string){const parts=spec.split(',').map(s=>s.split('.'));this.tests.push(r=>parts.some(([k,op,...rest])=>op==='ilike'?String(r[k]??'').toLowerCase().includes(rest.join('.').replaceAll('%','').replaceAll('_',' ').toLowerCase()):op==='is'?r[k]==null:String(r[k])===rest.join('.')));return this;}
 order(key:string,opts:any={}){this.orders.push({key,asc:opts.ascending!==false});return this;}
 limit(n:number){this.end=this.start+n;return this;}
 range(a:number,b:number){this.start=a;this.end=b+1;return this;}
 single(){this.one=true;return this;}
 maybeSingle(){this.one=true;return this;}
 insert(p:any){this.op='insert';this.payload=p;return this;}
 upsert(p:any){this.op='upsert';this.payload=p;return this;}
 update(p:any){this.op='update';this.payload=p;return this;}
 delete(){this.op='delete';return this;}
 then(a:any,b:any){this.memo??=Promise.resolve().then(()=>this.run());return this.memo.then(a,b);}
 run(){
  if(this.op!=='read')return result(null,{message:'公开展示仅供浏览',code:'PUBLIC_READ_ONLY'});
  let rows=(read()[this.table]??[]).filter(r=>this.tests.every(f=>f(r)));
  const count=rows.length;
  rows=[...rows].sort((a,b)=>{for(const o of this.orders){const d=String(a[o.key]??'~').localeCompare(String(b[o.key]??'~'));if(d)return o.asc?d:-d;}return 0;}).slice(this.start,this.end);
  return result(this.head?null:this.one?rows[0]??null:rows,null,count);
 }
}
async function rpc(name:string,p:any={}){
 const db=read();
 if(name==='search_my_workspace'||name==='query_my_opportunities'){
  const owner=profile().id;
  if((db.privacy_locks??[]).some(row=>row.user_id===owner&&row.is_locked))return result(null,{message:'privacy_locked'});
  return result(name==='search_my_workspace'?searchPublicWorkspace(db,owner,p):queryPublicOpportunities(db,owner,p));
 }
 if(name==='read_my_mailbox'){
  const all=db.inbox_mail_view??[],counts:any[]=[];
  for(const category of ['job','academic','other'])for(const priority of ['important','attention','normal'])counts.push({category,priority,count:all.filter(m=>m.category===category&&m.priority===priority).length});
  const rows=all.filter(m=>(!p.target_category||m.category===p.target_category)&&(!p.target_priority||m.priority===p.target_priority)).sort((a,b)=>b.received_at.localeCompare(a.received_at));
  return result({counts,total:rows.length,unfinished:0,queued:0,messages:rows.slice(((p.target_page||1)-1)*30,(p.target_page||1)*30)});
 }
 if(name==='get_my_permission_decision')return result([{allowed:false,reason:'public_read_only',decision:'denied'}]);
 if(name==='resume_deletion_work'&&p.action==='list')return result([]);
 if(name==='get_my_opportunity_skills')return result((db.opportunity_skills??[]).filter(r=>r.opportunity_id===p.target_opportunity_id));
 if(name==='ensure_my_report_schedules')return result([]);
 if(name==='reconcile_my_permissions')return result(0);
 if(name==='manual_radar'&&p.target_action==='read')return result({items:db.radar_items??[],runs:db.radar_runs??[]});
 if(name==='report_ai_work')return result({allowed:false,revision:'local'});
 if(name==='daily_discovery')return result({settings:{enabled:true,time_zone:'Asia/Shanghai'},reports:[]});
 if(name==='get_my_runtime_state')return result([{privacy_locked:false,ai_enabled:false}]);
 if(name==='get_my_capability_decisions')return result([]);
 return result(null,{message:'此副本未连接外部服务，当前操作未执行。',code:'LOCAL_UNAVAILABLE'});
}
export const localClient={
 from:(name:string)=>new Query(name),rpc,
 auth:{getClaims:async()=>result({claims:{sub:profile().id}}),getUser:async()=>result({user:{id:profile().id,last_sign_in_at:new Date().toISOString()}})},
 storage:{from:()=>({createSignedUrl:async(path:string)=>result({signedUrl:'/api/local/file?path='+encodeURIComponent(path)}),download:async(path:string)=>{const db=read();if(!db.resume_versions.some(r=>r.storage_path===path)||!/^local\/[a-zA-Z0-9_.-]+\.pdf$/.test(path))return result(null,{message:'not_found'});return result(new Blob([readFileSync(join(process.cwd(),'local-data/files',path))]));}})}
};

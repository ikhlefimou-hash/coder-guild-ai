import * as Y from 'npm:yjs@13.6.33';
import { z } from 'npm:zod@3.25.76';
import { clients, allowed, corsHeaders, response, encode, decode } from '../_shared/workspace-server.ts';
import { validateName, validateSource, languageFor, LANGUAGES, PERMISSIONS } from '../_shared/workspace-contract.ts';
const uuid=z.string().uuid();
const schema=z.discriminatedUnion('action',[
 z.object({action:z.literal('create_workspace'),group_id:uuid}),
 z.object({action:z.enum(['create','upload','copy']),workspace_id:uuid,name:z.string().max(120),parent_id:uuid.nullable(),is_folder:z.boolean().default(false),content:z.string().max(262144).default('')}),
 z.object({action:z.literal('rename'),workspace_id:uuid,file_id:uuid,name:z.string().max(120)}),
 z.object({action:z.literal('move'),workspace_id:uuid,file_id:uuid,parent_id:uuid.nullable()}),
 z.object({action:z.literal('delete'),workspace_id:uuid,file_id:uuid}),
 z.object({action:z.literal('document'),workspace_id:uuid,file_id:uuid,update:z.string().max(1500000),language:z.enum(LANGUAGES).optional()}),
 z.object({action:z.literal('permissions'),workspace_id:uuid,user_id:uuid,role_name:z.string().min(1).max(60),permissions:z.array(z.enum(PERMISSIONS)).max(PERMISSIONS.length)}),
 z.object({action:z.literal('session'),workspace_id:uuid,id:uuid,file_id:uuid.nullable(),client_id:z.number().int().nonnegative().max(4294967295),selection:z.unknown().optional()}),
 z.object({action:z.literal('leave_session'),workspace_id:uuid,id:uuid}),
 z.object({action:z.literal('download'),workspace_id:uuid,file_id:uuid}),
]);
Deno.serve(async req=>{
 if(req.method==='OPTIONS') return new Response('ok',{headers:corsHeaders});
 try {
  if(req.method!=='POST') return response({error:'Method not allowed'},405);
  const {user,admin}=await clients(req);
  const raw=await req.text(); if(raw.length>1600000) return response({error:'Request too large'},413);
  const parsed=schema.safeParse(JSON.parse(raw)); if(!parsed.success) return response({error:parsed.error.flatten()},400);
  const body=parsed.data;
  if(body.action==='create_workspace') { const {data,error}=await admin.rpc('workspace_create',{_group:body.group_id,_actor:user.id}); if(error) throw error; return response({id:data}); }
  const w=body.workspace_id;
  if(body.action==='download') { await allowed(admin,w,user.id,'download_files'); await allowed(admin,w,user.id,'read_files'); const {data,error}=await admin.from('workspace_documents').select('content').eq('workspace_id',w).eq('file_id',body.file_id).single(); if(error) throw error; return response(data); }
  let data: Record<string,unknown>={...body};
  if(['create','upload','copy'].includes(body.action)) {
   const b=body as Extract<typeof body,{action:'create'|'upload'|'copy'}>; validateName(b.name,b.is_folder); validateSource(b.content);
   const doc=new Y.Doc(); doc.getText('content').insert(0,b.content); data={...b,snapshot:encode(Y.encodeStateAsUpdate(doc)),language:languageFor(b.name)}; doc.destroy();
  }
  if(body.action==='rename') { const {data:f}=await admin.from('workspace_files').select('is_folder').eq('id',body.file_id).eq('workspace_id',w).single(); validateName(body.name,f?.is_folder ?? false); }
  if(body.action==='session') {
   await allowed(admin,w,user.id,'read_files');
   const {data:p}=await admin.from('profiles').select('username,full_name').eq('id',user.id).single();
   data={...body,state:{selection:body.selection ?? null,user:{name:p?.full_name || p?.username || 'Member',colorIndex:parseInt(user.id.slice(0,4),16)%6}}};
  }
  if(body.action==='document') {
   await allowed(admin,w,user.id,'edit_files');
   const update=decode(body.update); const incoming=new Y.Doc(); Y.applyUpdate(incoming,update); incoming.destroy();
   for(let attempt=0;attempt<8;attempt++) {
    const {data:old,error}=await admin.from('workspace_documents').select('snapshot,revision').eq('file_id',body.file_id).eq('workspace_id',w).single(); if(error) throw error;
    const doc=new Y.Doc(); Y.applyUpdate(doc,decode(old.snapshot)); Y.applyUpdate(doc,update); const content=validateSource(doc.getText('content').toString());
    data={file_id:body.file_id,snapshot:encode(Y.encodeStateAsUpdate(doc)),content,revision:old.revision}; doc.destroy();
    const {error:save}=await admin.rpc('workspace_mutate',{_workspace:w,_actor:user.id,_action:'document',_data:data});
    if(!save) return response({saved:true,revision:old.revision+1}); if(save.code!=='40001') throw save;
   }
   return response({error:'Concurrent update; retry saving'},409);
  }
  const {data:result,error}=await admin.rpc('workspace_mutate',{_workspace:w,_actor:user.id,_action:body.action,_data:data}); if(error) throw error;
  return response(result);
 } catch(error) { const message=error instanceof Error ? error.message : (error as {message?:string})?.message ?? 'Workspace request failed'; return response({error:message},message.includes('permission')||message.includes('admin')?403:message==='Sign in required'?401:400); }
});

import git from 'npm:isomorphic-git@1.44.20';
import { Volume, createFsFromVolume } from 'npm:memfs@4.80.1';
import { z } from 'npm:zod@3.25.76';
import * as Y from 'npm:yjs@13.6.33';
import { validateName, validateSource, languageFor } from '../_shared/workspace-contract.ts';
import { clients, allowed, corsHeaders, response, encode, decode } from '../_shared/workspace-server.ts';
const schema=z.object({workspace_id:z.string().uuid(),action:z.enum(['status','init','stage','unstage','commit','branch','delete_branch','details','checkout','merge','revert']),path:z.string().max(1024).optional(),message:z.string().trim().min(1).max(500).optional(),branch:z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9_/-]{0,79}$/).optional(),oid:z.string().regex(/^[0-9a-f]{40}$/).optional(),offset:z.number().int().min(0).max(10000).default(0)});
Deno.serve(async req=>{
 if(req.method==='OPTIONS') return new Response('ok',{headers:corsHeaders});
 try {
  if(req.method!=='POST') return response({error:'Method not allowed'},405);
  const {user,admin}=await clients(req); const parsed=schema.safeParse(await req.json()); if(!parsed.success) return response({error:parsed.error.flatten()},400); const b=parsed.data;
  const permission=['branch','delete_branch','checkout'].includes(b.action)?'git_branch':b.action==='merge'?'git_merge':['stage','unstage','commit','revert'].includes(b.action)?'git_commit':'git_access';
  await allowed(admin,b.workspace_id,user.id,'git_access'); await allowed(admin,b.workspace_id,user.id,'read_files'); await allowed(admin,b.workspace_id,user.id,permission);
  const {data:repo,error:repoError}=await admin.from('git_repositories').select('objects,revision').eq('workspace_id',b.workspace_id).maybeSingle(); if(repoError) throw repoError;
  const vol=new Volume(); const fs=createFsFromVolume(vol); fs.mkdirSync('/repo',{recursive:true});
  for(const [path,value] of Object.entries(repo?.objects ?? {})) { if(!path.startsWith('/repo/.git/')||path.split('/').includes('..')||typeof value!=='string') throw new Error('Invalid repository object'); fs.mkdirSync(path.slice(0,path.lastIndexOf('/')),{recursive:true}); fs.writeFileSync(path,decode(value)); }
  const [{data:files,error:fe},{data:docs,error:de}]=await Promise.all([admin.from('workspace_files').select('id,parent_id,name,is_folder').eq('workspace_id',b.workspace_id),admin.from('workspace_documents').select('file_id,content,snapshot,revision').eq('workspace_id',b.workspace_id)]); if(fe||de) throw fe||de;
  const tree=new Map((files??[]).map(f=>[f.id,f])); const contents=new Map((docs??[]).map(d=>[d.file_id,d.content]));
  function filePath(id:string):string { const parts:string[]=[]; const seen=new Set<string>(); let item=tree.get(id); while(item) { if(seen.has(item.id)) throw new Error('Invalid directory tree'); seen.add(item.id); parts.unshift(item.name); item=item.parent_id?tree.get(item.parent_id):undefined; } return parts.join('/'); }
  for(const f of files??[]) { const path='/repo/'+filePath(f.id); if(f.is_folder) fs.mkdirSync(path,{recursive:true}); else { fs.mkdirSync(path.slice(0,path.lastIndexOf('/')),{recursive:true}); fs.writeFileSync(path,contents.get(f.id)??''); } }
  const base={fs,dir:'/repo'};
  if(!repo && b.action!=='init') return response({initialized:false,branches:[],history:[],status:[]});
  let event='git_updated', oid:string|undefined;
  const author={name:user.id.slice(0,8),email:user.id+'@users.devhub.invalid'};
  const appliesFiles=['checkout','merge','revert'].includes(b.action);
  if(appliesFiles) {
   const status=await git.statusMatrix(base); if(status.some(row=>row[1]!==row[2]||row[1]!==row[3])) throw new Error('Commit or discard working changes before switching, merging, or reverting');
   if(b.action==='checkout') { if(!b.branch)throw new Error('Branch required');await git.checkout({...base,ref:b.branch});event='branch_switched'; }
   if(b.action==='merge') {
    if(!b.branch)throw new Error('Branch required');const current=await git.currentBranch(base);if(!current||current===b.branch)throw new Error('Select another branch');
    try {const merged=await git.merge({...base,ours:current,theirs:b.branch,author,message:b.message??`Merge ${b.branch}`});oid=merged.oid;await git.checkout({...base,ref:current,force:true});event='branch_merged';}
    catch(e){const err=e as {code?:string;data?:{filepaths?:string[]};message?:string};if(err.code==='MergeConflictError')return response({error:'Merge conflict: resolve source changes before retrying',conflicts:err.data?.filepaths??[]},409);throw e;}
   }
   if(b.action==='revert') {
    if(!b.oid)throw new Error('Commit required');const commit=await git.readCommit({...base,oid:b.oid});if(commit.commit.parent.length>1)throw new Error('Reverting merge commits requires an explicit mainline and is not supported');
    const parent=commit.commit.parent[0];const paths=new Set([...await git.listFiles({...base,ref:b.oid}),...(parent?await git.listFiles({...base,ref:parent}):[])]);
    for(const path of paths){let before:string|undefined,after:string|undefined;try{after=new TextDecoder().decode((await git.readBlob({...base,oid:b.oid,filepath:path})).blob);}catch{}if(parent)try{before=new TextDecoder().decode((await git.readBlob({...base,oid:parent,filepath:path})).blob);}catch{}if(before===after)continue;const current=fs.existsSync('/repo/'+path)?fs.readFileSync('/repo/'+path,'utf8'):undefined;if(current!==after)throw new Error(`Revert conflict in ${path}; current source differs from the commit`);if(before===undefined){if(fs.existsSync('/repo/'+path))fs.unlinkSync('/repo/'+path);await git.remove({...base,filepath:path});}else{fs.mkdirSync(('/repo/'+path).slice(0,('/repo/'+path).lastIndexOf('/')),{recursive:true});fs.writeFileSync('/repo/'+path,before);await git.add({...base,filepath:path});}}
    oid=await git.commit({...base,message:`Revert ${b.oid.slice(0,8)}: ${commit.commit.message.trim()}`,author});event='commit_reverted';
   }
  }
  if(b.action==='init') { if(repo) throw new Error('Repository already initialized'); await git.init({...base,defaultBranch:'main'}); event='repository_initialized'; }
  if(['stage','unstage'].includes(b.action)) { if(!b.path || b.path.includes('..') || b.path.startsWith('/') || b.path.split('/').includes('.git')) throw new Error('Invalid source path'); const filepath=b.path; if(b.action==='stage') { if(fs.existsSync('/repo/'+filepath)) await git.add({...base,filepath}); else await git.remove({...base,filepath}); } else await git.resetIndex({...base,filepath}); }
  if(b.action==='commit') { if(!b.message) throw new Error('A commit message is required'); const status=await git.statusMatrix(base); if(!status.some(row=>row[1]!==row[3])) throw new Error('No staged changes'); const {data:p}=await admin.from('profiles').select('username').eq('id',user.id).single(); oid=await git.commit({...base,message:b.message,author:{name:p?.username??'DevHub member',email:user.id+'@users.devhub.invalid'}}); event='commit_created'; }
  if(b.action==='branch'||b.action==='delete_branch') { if(!b.branch || b.branch.includes('..') || b.branch.endsWith('/') || b.branch.includes('//')) throw new Error('Invalid branch name'); if(b.action==='branch') { await git.branch({...base,ref:b.branch}); event='branch_created'; } else { if(b.branch==='main' || b.branch===await git.currentBranch(base)) throw new Error('Cannot delete the current or protected main branch'); const current=await git.resolveRef({...base,ref:'HEAD'}); const candidate=await git.resolveRef({...base,ref:b.branch}); if(!(await git.isDescendent({...base,oid:current,ancestor:candidate})) && candidate!==current) throw new Error('Branch has unmerged commits'); await git.deleteBranch({...base,ref:b.branch}); event='branch_deleted'; } }
  if(b.action==='details') { if(!b.oid) throw new Error('Commit required'); const commit=await git.readCommit({...base,oid:b.oid}); const parent=commit.commit.parent[0]; const names=new Set([...await git.listFiles({...base,ref:b.oid}),...(parent?await git.listFiles({...base,ref:parent}):[])]); const changes=[]; for(const path of names) { const get=async(ref?:string)=>{ if(!ref) return ''; try { const {blob}=await git.readBlob({...base,oid:ref,filepath:path}); return new TextDecoder().decode(blob); } catch {return '';} }; const before=await get(parent),after=await get(b.oid); if(before!==after) changes.push({path,before,after}); } return response({commit,changes}); }
  if(b.action!=='status') {
   const objects:Record<string,string>={}; function walk(path:string) { for(const name of fs.readdirSync(path)) { const full=path+'/'+name; if(fs.statSync(full).isDirectory()) walk(full); else objects[full]=encode(new Uint8Array(fs.readFileSync(full) as Uint8Array)); } } walk('/repo/.git');
   const data:Record<string,unknown>={permission,revision:repo?.revision??0,objects,event,oid,branch:b.branch,message:b.message};
   if(appliesFiles){
    const output=new Map<string,string>();for(const path of await git.listFiles(base)){const parts=path.split('/');parts.forEach((part,i)=>validateName(part,i<parts.length-1));output.set(path,validateSource(fs.readFileSync('/repo/'+path,'utf8') as string));}
    const changes:Record<string,unknown>[]=[];const existing=new Map((files??[]).filter(f=>!f.is_folder).map(f=>[filePath(f.id),f]));
    for(const [path,f]of existing)if(!output.has(path))changes.push({kind:'delete',file_id:f.id});
    for(const [path,content]of output){const f=existing.get(path);const old=docs?.find(d=>d.file_id===f?.id);if(old?.content===content)continue;const doc=new Y.Doc();if(old)Y.applyUpdate(doc,decode(old.snapshot));const source=doc.getText('content');source.delete(0,source.length);source.insert(0,content);changes.push({kind:'write',file_id:f?.id??null,path,content,snapshot:encode(Y.encodeStateAsUpdate(doc)),revision:old?.revision??0,language:languageFor(path)});doc.destroy();}
    data.changes=changes;data.baseline=docs?.map(d=>({file_id:d.file_id,revision:d.revision}))??[];
    const {error}=await admin.rpc('workspace_git_apply',{_workspace:b.workspace_id,_actor:user.id,_data:data});if(error)throw error;
   }else{const {error}=await admin.rpc('workspace_mutate',{_workspace:b.workspace_id,_actor:user.id,_action:'git_save',_data:data});if(error)throw error;}
  }
  const branches=await git.listBranches(base); const current=await git.currentBranch(base); let history:unknown[]=[]; try {history=(await git.log({...base,depth:b.offset+30})).slice(b.offset,b.offset+30);} catch { /* Unborn main has no history. */ }
  const branchHeads:Record<string,string>={};for(const branch of branches){try{branchHeads[branch]=await git.resolveRef({...base,ref:branch});}catch{}}
  return response({initialized:true,current,branches,branchHeads,history,status:await git.statusMatrix(base),oid});
 } catch(error) { const message=error instanceof Error?error.message:(error as {message?:string})?.message??'Git operation failed'; return response({error:message},message.includes('permission')?403:message==='Sign in required'?401:message.includes('Concurrent')?409:400); }
});

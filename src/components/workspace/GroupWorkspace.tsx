import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Code2, FolderTree, Loader2, ShieldCheck, X, Terminal, RefreshCw } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useI18n } from '@/lib/i18n';
import { Button } from '@/components/ui/button';
import { workspaceCall, pathFor } from '@/lib/workspace/api';
import { permitted, type Permission, type WorkspaceFile, type WorkspaceDocument, type WorkspaceGrant, type WorkspaceSession, type WorkspaceActivity } from '@/lib/workspace/types';
import FileExplorer from './FileExplorer';
import PermissionsPanel, { type WorkspaceMember } from './PermissionsPanel';
import { workspaceText } from './text';
import { toast } from 'sonner';
const CollaborativeEditor=lazy(()=>import('./CollaborativeEditor'));
const GitPanel=lazy(()=>import('./GitPanel'));
export default function GroupWorkspace({groupId,view,onChat}:{groupId:string;view:string;onChat:()=>void}) {
 const {user}=useAuth();const {lang,dir}=useI18n();const text=workspaceText(lang);const [params,setParams]=useSearchParams();const [workspace,setWorkspace]=useState<string>();const [role,setRole]=useState<string|null>(null);const [grants,setGrants]=useState<WorkspaceGrant[]>([]);const [members,setMembers]=useState<WorkspaceMember[]>([]);const [files,setFiles]=useState<WorkspaceFile[]>([]);const [document,setDocument]=useState<WorkspaceDocument>();const [sessions,setSessions]=useState<WorkspaceSession[]>([]);const [activity,setActivity]=useState<WorkspaceActivity[]>([]);const [activityLimit,setActivityLimit]=useState(30);const [open,setOpen]=useState<string[]>([]);const [active,setActive]=useState<string>();const [loading,setLoading]=useState(true);const [error,setError]=useState('');const [busy,setBusy]=useState(false);const [explorer,setExplorer]=useState(false);const [showPermissions,setShowPermissions]=useState(false);const [connected,setConnected]=useState(false);const activeRef=useRef(active);activeRef.current=active;const loadSequence=useRef(0);
 const can=useCallback((permission:Permission)=>permitted(role==='admin',role!==null,grants.find(g=>g.user_id===user?.id)?.permissions??[],permission),[role,grants,user?.id]);
 const canRead=can('read_files');
 const load=useCallback(async()=>{
  if(!user)return;const sequence=++loadSequence.current;
  try {
   const [{data:w,error:we},{data:membership,error:me}]=await Promise.all([supabase.from('group_workspaces').select('id').eq('group_id',groupId).maybeSingle(),supabase.from('group_members').select('role').eq('group_id',groupId).eq('user_id',user.id).maybeSingle()]);if(we||me)throw we||me;if(sequence!==loadSequence.current)return;setRole(membership?.role??null);setWorkspace(w?.id);
   if(!w){setFiles([]);setDocument(undefined);return;}
   const {data:permissions,error:pe}=await supabase.from('workspace_permissions').select('user_id,role_name,permissions').eq('workspace_id',w.id);if(pe)throw pe;if(sequence!==loadSequence.current)return;setGrants(permissions??[]);
   const isAllowed=(p:Permission)=>permitted(membership?.role==='admin',!!membership,permissions?.find(g=>g.user_id===user.id)?.permissions??[],p);
   if(!isAllowed('workspace_access')||!isAllowed('read_files')){setFiles([]);setDocument(undefined);setSessions([]);setActivity([]);setOpen([]);setActive(undefined);for(const key of Object.keys(localStorage))if(key.startsWith(`devhub-draft:${user.id}:${w.id}:`))localStorage.removeItem(key);return;}
   const [fileResult,sessionResult,activityResult,memberResult]=await Promise.all([supabase.from('workspace_files').select('*').eq('workspace_id',w.id).order('name'),supabase.from('workspace_sessions').select('*').eq('workspace_id',w.id).gte('updated_at',new Date(Date.now()-65000).toISOString()).limit(100),supabase.from('workspace_activity').select('*').eq('workspace_id',w.id).order('id',{ascending:false}).limit(activityLimit),supabase.from('group_members').select('user_id,role').eq('group_id',groupId)]);if(fileResult.error||sessionResult.error||activityResult.error||memberResult.error)throw fileResult.error||sessionResult.error||activityResult.error||memberResult.error;
   if(sequence!==loadSequence.current)return;setFiles(fileResult.data??[]);setSessions(sessionResult.data??[]);setActivity(activityResult.data??[]);
   const ids=memberResult.data?.map(m=>m.user_id)??[];const {data:profiles}=ids.length?await supabase.from('profiles').select('id,username,full_name').in('id',ids):{data:[]};if(sequence!==loadSequence.current)return;setMembers((memberResult.data??[]).map(m=>({...m,name:profiles?.find(p=>p.id===m.user_id)?.full_name||profiles?.find(p=>p.id===m.user_id)?.username||m.user_id.slice(0,8)})));
   const current=activeRef.current;if(current){const {data:doc,error:de}=await supabase.from('workspace_documents').select('file_id,snapshot,revision,content').eq('workspace_id',w.id).eq('file_id',current).maybeSingle();if(de)throw de;if(sequence===loadSequence.current){setDocument(doc??undefined);if(!doc){setOpen(old=>old.filter(id=>id!==current));setActive(undefined);}}}
   setError('');
  }catch(e){if(sequence===loadSequence.current)setError(e instanceof Error?e.message:text.error);}finally{if(sequence===loadSequence.current)setLoading(false);}
 },[user,groupId,activityLimit,text.error]);
 const refresh=useCallback(()=>{void load();},[load]);
 useEffect(()=>{void load();},[load]);
 useEffect(()=>{if(!user)return;let timeout:ReturnType<typeof setTimeout>;const channel=supabase.channel(`workspace:${user.id}`,{config:{private:true}}).on('broadcast',{event:'changed'},()=>{clearTimeout(timeout);timeout=setTimeout(()=>void load(),180);}).subscribe(status=>{setConnected(status==='SUBSCRIBED');if(status==='SUBSCRIBED')void load();});const visibility=()=>{if(window.document.visibilityState==='visible')void load();};window.document.addEventListener('visibilitychange',visibility);return()=>{clearTimeout(timeout);window.document.removeEventListener('visibilitychange',visibility);void supabase.removeChannel(channel);};},[user?.id,load]);
 const openFile=useCallback((id:string)=>{setOpen(prev=>prev.includes(id)?prev:[...prev,id]);setActive(id);setExplorer(false);},[]);
 useEffect(()=>{const id=params.get('workspaceFile');if(id&&files.some(f=>f.id===id&&!f.is_folder))openFile(id);},[params,files,openFile]);
 useEffect(()=>{if(!active||!workspace||!canRead)return;let cancelled=false;setDocument(undefined);void supabase.from('workspace_documents').select('file_id,snapshot,revision,content').eq('workspace_id',workspace).eq('file_id',active).single().then(({data,error})=>{if(cancelled)return;if(error)setError(error.message);else setDocument(data);});return()=>{cancelled=true;};},[active,workspace,canRead]);
 async function create(){setBusy(true);try{await workspaceCall({action:'create_workspace',group_id:groupId});await load();}catch(e){setError(e instanceof Error?e.message:text.error);}finally{setBusy(false);}}
 async function share(value:string){if(!user)return;const {error:postError}=await supabase.from('group_posts').insert({group_id:groupId,author_id:user.id,content:value});if(postError){toast.error(postError.message);return;}toast.success(text.chatShared);onChat();}
 const file=files.find(f=>f.id===active);const shareFile=()=>{if(file)void share(`${pathFor(file.id,files)}\n/dashboard/groups/${groupId}?workspaceFile=${file.id}`);};
 const activeMembers=sessions.map(s=>({id:s.id,...(s.state as {user?:{name:string;colorIndex:number}})?.user}));
 if(loading)return <div className="flex justify-center p-12"><Loader2 className="h-6 w-6 animate-spin text-primary"/></div>;
 return <section className="mt-3 min-w-0 border border-border bg-card" dir={dir} aria-label={text.title}>
  <div className="flex flex-wrap items-center gap-2 border-b px-3 py-3"><Code2 className="h-5 w-5 shrink-0 text-primary"/><h2 className="min-w-0 flex-1 text-sm font-semibold sm:text-base">{text.title}</h2><span className="text-xs text-muted-foreground">{connected?text.connected:text.offline}</span><Button variant="ghost" size="icon" title={text.refresh} aria-label={text.refresh} onClick={refresh}><RefreshCw className="h-4 w-4"/></Button>{workspace&&role==='admin'&&<Button variant="ghost" size="icon" title={text.permissions} aria-label={text.permissions} onClick={()=>setShowPermissions(prev=>!prev)}><ShieldCheck className="h-4 w-4"/></Button>}</div>
  {error&&<p role="alert" className="border-b p-3 text-sm text-destructive">{error}</p>}
  {!workspace?<div className="space-y-3 p-8"><p className="text-sm text-muted-foreground">{text.notCreated}</p>{role==='admin'&&<Button disabled={busy} onClick={()=>void create()}>{text.createWorkspace}</Button>}</div>:!can('workspace_access')?<p className="p-8 text-sm text-muted-foreground">{text.locked}</p>:!can('read_files')?<p className="p-8 text-sm text-muted-foreground">{text.readDenied}</p>:<>
   {showPermissions&&role==='admin'&&<PermissionsPanel workspaceId={workspace} members={members} grants={grants} text={text} onSaved={refresh}/>}
   {view==='git'?<Suspense fallback={<Loader2 className="m-8 h-5 w-5 animate-spin"/>}><GitPanel workspaceId={workspace} can={can} text={text} onShare={value=>void share(value)}/></Suspense>:view==='activity'?<div className="p-4">{activity.length?activity.map(a=><div key={a.id} className="flex flex-wrap gap-2 border-b py-3 text-xs"><span className="font-medium">{members.find(m=>m.user_id===a.user_id)?.name??a.user_id.slice(0,8)}</span><span className="font-mono">{a.action}</span><time className="ms-auto text-muted-foreground">{new Date(a.created_at).toLocaleString(lang)}</time></div>):<p className="text-sm text-muted-foreground">{text.noActivity}</p>}{activity.length===activityLimit&&<Button variant="outline" className="mt-3" onClick={()=>setActivityLimit(limit=>Math.min(limit+30,300))}>{text.more}</Button>}</div>:<>
    <div className="workspace-editor-layout flex min-h-0 min-w-0 flex-col md:flex-row">
     <div className="flex shrink-0 items-center gap-2 border-b px-2 md:hidden"><Button variant="ghost" size="icon" title={text.explorer} aria-label={text.explorer} onClick={()=>setExplorer(prev=>!prev)}><FolderTree className="h-4 w-4"/></Button><span className="text-xs">{text.explorer}</span></div>
     <aside className={`${explorer||view==='files'?'flex':'hidden'} max-h-64 w-full shrink-0 flex-col border-b md:flex md:max-h-none md:w-56 md:border-b-0 md:border-e`}><FileExplorer workspaceId={workspace} files={files} activeId={active} can={can} text={text} onOpen={openFile} refresh={refresh}/></aside>
     <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <div className="flex h-12 shrink-0 overflow-x-auto border-b bg-muted/40" dir="ltr">{open.map(id=>{const item=files.find(f=>f.id===id);return item?<div key={id} className={`flex min-w-0 shrink-0 items-center border-e ${active===id?'border-t-2 border-t-primary bg-card':''}`}><Button variant="ghost" className="h-full max-w-48 rounded-none px-3 text-xs" onClick={()=>setActive(id)}><span className="truncate">{item.name}</span></Button><Button variant="ghost" size="icon" className="h-7 w-7 shrink-0" title={text.close} aria-label={`${text.close} ${item.name}`} onClick={()=>{setOpen(old=>old.filter(value=>value!==id));if(active===id){setActive(open.find(value=>value!==id));if(params.get('workspaceFile')===id){params.delete('workspaceFile');setParams(params);}}}}><X className="h-3 w-3"/></Button></div>:null;})}</div>
      {file&&document&&user?<Suspense fallback={<Loader2 className="m-auto h-6 w-6 animate-spin"/>}><CollaborativeEditor key={file.id} file={file} document={document} userId={user.id} canEdit={can('edit_files')} sessions={sessions} text={text} onSaved={refresh} onShare={shareFile}/></Suspense>:<div className="m-auto flex flex-col items-center gap-3 p-6 text-center"><Code2 className="h-10 w-10 text-primary"/><p className="text-sm text-muted-foreground">{text.openFile}</p></div>}
     </div>
    </div>
    <div className="flex flex-wrap items-center gap-2 border-t px-3 py-2 text-xs text-muted-foreground"><span>{text.active}:</span>{activeMembers.map(s=><span key={s.id} className={`collaborator collaborator-${s.colorIndex??0}`} title={s.name}>{s.name}</span>)}</div>
    <div className="flex flex-wrap items-center gap-2 border-t bg-muted/30 px-3 py-3 text-xs text-muted-foreground"><Terminal className="h-4 w-4"/><span>{text.terminal}</span><span>· {text.terminalReason}</span></div>
   </>}
  </>}
 </section>;
}

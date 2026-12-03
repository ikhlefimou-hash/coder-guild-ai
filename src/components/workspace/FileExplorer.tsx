import { useRef, useState } from 'react';
import { FileCode2, Folder, FolderOpen, ChevronRight, ChevronDown, Plus, FolderPlus, Upload, MoreHorizontal, Pencil, Trash2, Copy, Move, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';
import { type WorkspaceFile, type Permission, validateName, validateSource, MAX_SOURCE_BYTES } from '@/lib/workspace/types';
import { workspaceCall, pathFor } from '@/lib/workspace/api';
import type { WorkspaceText } from './text';
interface Props {workspaceId:string;files:WorkspaceFile[];activeId?:string;can:(p:Permission)=>boolean;onOpen:(id:string)=>void;refresh:()=>void;text:WorkspaceText;}
export default function FileExplorer({workspaceId,files,activeId,can,onOpen,refresh,text}:Props) {
 const upload=useRef<HTMLInputElement>(null);const [expanded,setExpanded]=useState<Set<string>>(new Set());const [dialog,setDialog]=useState<{action:'create'|'rename'|'move'|'copy'|'delete';file?:WorkspaceFile;folder?:boolean}|null>(null);const [name,setName]=useState('');const [parent,setParent]=useState('');const [busy,setBusy]=useState(false);
 function show(action:'create'|'rename'|'move'|'copy'|'delete',file?:WorkspaceFile,folder=false){setDialog({action,file,folder});setName(action==='copy'?`copy-${file?.name??''}`:file?.name??'');setParent(file?.parent_id??'');}
 async function submit(){if(!dialog)return;setBusy(true);try{
  const action=dialog.action;const body:Record<string,unknown>={action,workspace_id:workspaceId};
  if(action==='create'||action==='copy'){validateName(name,dialog.folder);let content='';if(action==='copy'&&dialog.file){const {supabase}=await import('@/integrations/supabase/client');const {data,error}=await supabase.from('workspace_documents').select('content').eq('file_id',dialog.file.id).eq('workspace_id',workspaceId).single();if(error)throw error;content=data.content;}Object.assign(body,{name,parent_id:parent||null,is_folder:dialog.folder??false,content});}
  else{Object.assign(body,{file_id:dialog.file?.id});if(action==='rename')body.name=validateName(name,dialog.file?.is_folder);if(action==='move')body.parent_id=parent||null;}
  const result=await workspaceCall<{id?:string}>(body);setDialog(null);refresh();if(result.id&&!dialog.folder)onOpen(result.id);
 }catch(e){toast.error(e instanceof Error?e.message:text.error);}finally{setBusy(false);}}
 async function downloadFile(file:WorkspaceFile){try{const {content}=await workspaceCall<{content:string}>({action:'download',workspace_id:workspaceId,file_id:file.id});const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}));link.download=file.name;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);}catch(e){toast.error(e instanceof Error?e.message:text.error);}}
 async function uploadFile(file?:File){if(!file)return;try{validateName(file.name);if(file.size>MAX_SOURCE_BYTES)throw new Error(text.sourceLimit);const content=validateSource(new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer()));await workspaceCall({action:'upload',workspace_id:workspaceId,name:file.name,parent_id:null,is_folder:false,content});refresh();}catch(e){toast.error(e instanceof Error?e.message:text.error);}}
 function node(parentId:string|null):React.ReactNode{return files.filter(f=>f.parent_id===parentId).sort((a,b)=>Number(b.is_folder)-Number(a.is_folder)||a.name.localeCompare(b.name)).map(f=><div key={f.id}>
  <div className={`flex h-9 min-w-0 items-center gap-1 ${activeId===f.id?'bg-accent text-accent-foreground':''}`}>
   <Button variant="ghost" className="h-9 min-w-0 flex-1 justify-start gap-1 px-2 text-start text-xs" onClick={()=>f.is_folder?setExpanded(prev=>{const next=new Set(prev);if(next.has(f.id))next.delete(f.id);else next.add(f.id);return next;}):onOpen(f.id)}>
    {f.is_folder?(expanded.has(f.id)?<ChevronDown className="h-3 w-3 shrink-0"/>:<ChevronRight className="h-3 w-3 shrink-0"/>):<span className="w-3 shrink-0"/>}
    {f.is_folder?(expanded.has(f.id)?<FolderOpen className="h-4 w-4 shrink-0 text-primary"/>:<Folder className="h-4 w-4 shrink-0 text-primary"/>):<FileCode2 className="h-4 w-4 shrink-0 text-muted-foreground"/>}<span className="truncate">{f.name}</span>
   </Button>
   <DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-7 w-7 shrink-0" aria-label={`${f.name} ${text.confirm}`}><MoreHorizontal className="h-4 w-4"/></Button></DropdownMenuTrigger><DropdownMenuContent align="end">
    {can('edit_files')&&<><DropdownMenuItem onClick={()=>show('rename',f)}><Pencil className="me-2 h-4 w-4"/>{text.rename}</DropdownMenuItem><DropdownMenuItem onClick={()=>show('move',f)}><Move className="me-2 h-4 w-4"/>{text.move}</DropdownMenuItem></>}
    {can('create_files')&&!f.is_folder&&<DropdownMenuItem onClick={()=>show('copy',f)}><Copy className="me-2 h-4 w-4"/>{text.copy}</DropdownMenuItem>}
    {can('download_files')&&!f.is_folder&&<DropdownMenuItem onClick={()=>void downloadFile(f)}><Download className="me-2 h-4 w-4"/>{text.download}</DropdownMenuItem>}
    {can('delete_files')&&<DropdownMenuItem className="text-destructive" onClick={()=>show('delete',f)}><Trash2 className="me-2 h-4 w-4"/>{text.delete}</DropdownMenuItem>}
   </DropdownMenuContent></DropdownMenu>
  </div>{f.is_folder&&expanded.has(f.id)&&<div className="ms-3 border-s ps-1">{node(f.id)}</div>}
 </div>);}
 return <div className="flex h-full min-w-0 flex-col">
  <div className="flex h-12 shrink-0 items-center border-b px-2"><span className="me-auto text-xs font-semibold">{text.explorer}</span>
   {can('create_files')&&<><Button variant="ghost" size="icon" className="h-8 w-8" title={text.newFile} aria-label={text.newFile} onClick={()=>show('create')}><Plus className="h-4 w-4"/></Button><Button variant="ghost" size="icon" className="h-8 w-8" title={text.newFolder} aria-label={text.newFolder} onClick={()=>show('create',undefined,true)}><FolderPlus className="h-4 w-4"/></Button></>}
   {can('upload_files')&&<Button variant="ghost" size="icon" className="h-8 w-8" title={text.upload} aria-label={text.upload} onClick={()=>upload.current?.click()}><Upload className="h-4 w-4"/></Button>}
   <input ref={upload} type="file" className="hidden" accept=".ts,.tsx,.js,.jsx,.py,.html,.css,.json,.md,.sql,.txt,.yaml,.yml,.toml,.gitignore" onChange={e=>{void uploadFile(e.target.files?.[0]);e.target.value='';}}/>
  </div><div className="min-h-0 flex-1 overflow-auto py-2">{files.length?node(null):<p className="p-4 text-xs text-muted-foreground">{text.empty}</p>}</div>
  <Dialog open={!!dialog} onOpenChange={open=>!open&&!busy&&setDialog(null)}><DialogContent><DialogHeader><DialogTitle>{dialog?.action==='delete'?text.delete:dialog?.action==='move'?text.move:dialog?.action==='rename'?text.rename:dialog?.action==='copy'?text.copy:dialog?.folder?text.newFolder:text.newFile}</DialogTitle></DialogHeader>
   {dialog?.action==='delete'?<p className="text-sm">{text.deleteConfirm}</p>:<div className="space-y-3">{dialog?.action!=='move'&&<label className="block text-sm">{text.name}<Input aria-label={text.name} autoFocus value={name} onChange={e=>setName(e.target.value)} maxLength={120} dir="ltr"/></label>}{dialog?.action!=='rename'&&<label className="block text-sm">{text.parent}<select aria-label={text.parent} value={parent} onChange={e=>setParent(e.target.value)} className="mt-1 h-10 w-full rounded border bg-background px-2"><option value="">{text.root}</option>{files.filter(f=>f.is_folder&&f.id!==dialog?.file?.id).map(f=><option key={f.id} value={f.id}>{pathFor(f.id,files)}</option>)}</select></label>}</div>}
   <div className="flex justify-end gap-2"><Button variant="outline" disabled={busy} onClick={()=>setDialog(null)}>{text.cancel}</Button><Button variant={dialog?.action==='delete'?'destructive':'default'} disabled={busy} onClick={()=>void submit()}>{busy?text.busy:text.confirm}</Button></div>
  </DialogContent></Dialog>
 </div>;
}

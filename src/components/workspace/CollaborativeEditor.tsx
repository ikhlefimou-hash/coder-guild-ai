import { useCallback, useEffect, useRef, useState } from 'react';
import '@/lib/workspace/monaco';
import Editor, { type OnMount } from '@monaco-editor/react';
import type * as Monaco from 'monaco-editor';
import * as Y from 'yjs';
import { MonacoBinding } from 'y-monaco';
import { Awareness, applyAwarenessUpdate, removeAwarenessStates } from 'y-protocols/awareness';
import * as encoding from 'lib0/encoding';
import { useTheme } from 'next-themes';
import { Save, Search, Wand2, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LANGUAGES, type WorkspaceFile, type WorkspaceDocument, type WorkspaceSession } from '@/lib/workspace/types';
import { workspaceCall, decodeUpdate, encodeUpdate } from '@/lib/workspace/api';
import type { WorkspaceText } from './text';
interface Props {file:WorkspaceFile;document:WorkspaceDocument;userId:string;canEdit:boolean;sessions:WorkspaceSession[];text:WorkspaceText;onSaved:()=>void;onShare:()=>void;}
export default function CollaborativeEditor({file,document,userId,canEdit,sessions,text,onSaved,onShare}:Props) {
 const {resolvedTheme}=useTheme(); const editor=useRef<Monaco.editor.IStandaloneCodeEditor>(); const doc=useRef<Y.Doc>(); const awareness=useRef<Awareness>(); const binding=useRef<MonacoBinding>(); const timer=useRef<ReturnType<typeof setTimeout>>(); const sessionTimer=useRef<ReturnType<typeof setTimeout>>();const mounted=useRef(true);const generation=useRef(0);const saving=useRef(false);const latest=useRef({canEdit,onSaved,error:text.error});latest.current={canEdit,onSaved,error:text.error};
 const sessionId=useRef(crypto.randomUUID()); const key=`devhub-draft:${userId}:${file.workspace_id}:${file.id}`;
 const [status,setStatus]=useState<'saved'|'saving'|'unsaved'|'error'>('saved');const [error,setError]=useState('');const [language,setLanguage]=useState(file.language);const [warnings,setWarnings]=useState(0);const [ready,setReady]=useState(false);
 const save=useCallback(async()=>{
  const ydoc=doc.current; if(!ydoc||!latest.current.canEdit||saving.current||generation.current===0) return;
  saving.current=true;const version=generation.current;setStatus('saving');
  try {await workspaceCall({action:'document',workspace_id:file.workspace_id,file_id:file.id,update:encodeUpdate(Y.encodeStateAsUpdate(ydoc))});if(generation.current===version){generation.current=0;localStorage.removeItem(key);if(mounted.current){setStatus('saved');setError('');}}else if(mounted.current)setStatus('unsaved');latest.current.onSaved();}
  catch(e){if(mounted.current){setStatus('error');setError(e instanceof Error?e.message:latest.current.error);}}
  finally {saving.current=false;if(generation.current>version&&mounted.current)timer.current=setTimeout(()=>void save(),700);}
 },[file.id,file.workspace_id,key]);
 const sendPresence=useCallback(()=>{const a=awareness.current; if(!a)return;void workspaceCall({action:'session',workspace_id:file.workspace_id,id:sessionId.current,file_id:file.id,client_id:a.clientID,selection:a.getLocalState()?.selection??null}).catch(()=>{});},[file.id,file.workspace_id]);
 const onMount:OnMount=(instance,monaco)=>{
  editor.current=instance;const model=instance.getModel();if(!model)return;
  const ydoc=new Y.Doc();Y.applyUpdate(ydoc,decodeUpdate(document.snapshot),'remote');const a=new Awareness(ydoc);doc.current=ydoc;awareness.current=a;
  binding.current=new MonacoBinding(ydoc.getText('content'),model,new Set([instance]),a);
  ydoc.on('update',(_update:Uint8Array,origin:unknown)=>{if(origin==='remote'||!latest.current.canEdit)return;generation.current++;localStorage.setItem(key,encodeUpdate(Y.encodeStateAsUpdate(ydoc)));setStatus('unsaved');clearTimeout(timer.current);timer.current=setTimeout(()=>void save(),700);});
  const recovered=localStorage.getItem(key);if(recovered&&latest.current.canEdit){try{Y.applyUpdate(ydoc,decodeUpdate(recovered),'recovery');}catch{localStorage.removeItem(key);}}
  a.on('update',(_event:unknown,origin:unknown)=>{if(origin==='remote')return;clearTimeout(sessionTimer.current);sessionTimer.current=setTimeout(sendPresence,250);});
  instance.addCommand(monaco.KeyMod.CtrlCmd|monaco.KeyCode.KeyS,()=>void save());
  const validation=monaco.editor.onDidChangeMarkers(uris=>{if(uris.some(uri=>uri.toString()===model.uri.toString()))setWarnings(monaco.editor.getModelMarkers({resource:model.uri}).length);});
  instance.onDidDispose(()=>validation.dispose());setReady(true);sendPresence();
 };
 useEffect(()=>{mounted.current=true;const heartbeat=setInterval(sendPresence,25000);const online=()=>{sendPresence();void save();};window.addEventListener('online',online);const before=(e:BeforeUnloadEvent)=>{if(generation.current){e.preventDefault();e.returnValue='';}};window.addEventListener('beforeunload',before);return()=>{mounted.current=false;clearInterval(heartbeat);clearTimeout(timer.current);clearTimeout(sessionTimer.current);window.removeEventListener('online',online);window.removeEventListener('beforeunload',before);binding.current?.destroy();awareness.current?.destroy();doc.current?.destroy();void workspaceCall({action:'leave_session',workspace_id:file.workspace_id,id:sessionId.current}).catch(()=>{});};},[file.id,file.workspace_id,sendPresence,save]);
 useEffect(()=>{if(doc.current)try{Y.applyUpdate(doc.current,decodeUpdate(document.snapshot),'remote');}catch{setError(text.error);}},[document.snapshot,text.error]);
 useEffect(()=>{if(!canEdit){editor.current?.updateOptions({readOnly:true});localStorage.removeItem(key);}},[canEdit,key]);
 useEffect(()=>{
  const a=awareness.current;if(!a||!ready)return;const ids=new Set<number>();
  for(const s of sessions){if(s.file_id!==file.id||s.id===sessionId.current||Date.now()-new Date(s.updated_at).getTime()>65000)continue;ids.add(s.client_id);const encoder=encoding.createEncoder();encoding.writeVarUint(encoder,1);encoding.writeVarUint(encoder,s.client_id);encoding.writeVarUint(encoder,new Date(s.updated_at).getTime());encoding.writeVarString(encoder,JSON.stringify(s.state));try{applyAwarenessUpdate(a,encoding.toUint8Array(encoder),'remote');}catch{ /* malformed presence cannot affect the document */ }}
  removeAwarenessStates(a,[...a.getStates().keys()].filter(id=>id!==a.clientID&&!ids.has(id)),'remote');
 },[sessions,file.id,ready]);
 useEffect(()=>{
  const style=documentElementStyle();
  function documentElementStyle(){const element=window.document.createElement('style');window.document.head.appendChild(element);return element;}
  style.textContent=sessions.filter(s=>s.file_id===file.id&&s.id!==sessionId.current).map(s=>{const user=(s.state as {user?:{name?:string;colorIndex?:number}})?.user;const color=Math.max(0,Math.min(5,user?.colorIndex??0));const name=JSON.stringify((user?.name??'').replace(/[\n\r]/g,' '));return `.yRemoteSelection-${s.client_id}{background:hsl(var(--collaborator-${color}) / .2)}.yRemoteSelectionHead-${s.client_id}{border-color:hsl(var(--collaborator-${color}))}.yRemoteSelectionHead-${s.client_id}::after{content:${name};position:absolute;top:-1.4em;left:0;font-size:10px;white-space:nowrap;color:hsl(var(--collaborator-${color}));background:hsl(var(--card));}`;}).join('\n');
  return()=>style.remove();
 },[sessions,file.id]);
 return <div className="flex min-h-0 min-w-0 flex-1 flex-col" dir="ltr">
  <div className="flex flex-wrap items-center gap-1 border-b bg-card p-2">
   <Button variant="ghost" size="icon" title={text.save} aria-label={text.save} disabled={!canEdit||status==='saving'} onClick={()=>void save()}><Save className="h-4 w-4"/></Button>
   <Button variant="ghost" size="icon" title={text.search} aria-label={text.search} onClick={()=>editor.current?.getAction('editor.action.startFindReplaceAction')?.run()}><Search className="h-4 w-4"/></Button>
   <Button variant="ghost" size="icon" title={text.format} aria-label={text.format} disabled={!canEdit||!['typescript','javascript','html','css','json'].includes(language)} onClick={()=>editor.current?.getAction('editor.action.formatDocument')?.run()}><Wand2 className="h-4 w-4"/></Button>
   <Button variant="ghost" size="icon" title={text.share} aria-label={text.share} onClick={onShare}><Share2 className="h-4 w-4"/></Button>
   <select aria-label={text.language} value={language} onChange={e=>setLanguage(e.target.value)} className="max-w-36 rounded border bg-background px-2 py-1 text-xs">{LANGUAGES.map(l=><option key={l}>{l}</option>)}</select>
   <span className="ms-auto text-xs text-muted-foreground" aria-live="polite">{!canEdit?text.readOnly:status==='saved'?text.saved:status==='saving'?text.saving:status==='error'?text.unsaved:text.unsaved} · {warnings} ⚠</span>
  </div>
  {error&&<div role="alert" className="flex flex-wrap items-center gap-2 border-b p-2 text-xs text-destructive">{error}<Button size="sm" variant="outline" onClick={()=>void save()}>{text.retry}</Button></div>}
  <Editor height="100%" language={language} theme={resolvedTheme==='dark'?'vs-dark':'light'} path={`workspace://${file.workspace_id}/${file.id}`} onMount={onMount} options={{readOnly:!canEdit,minimap:{enabled:false},fontSize:14,automaticLayout:true,tabSize:2,wordWrap:'on',scrollBeyondLastLine:false,autoClosingBrackets:'always',padding:{top:12},renderWhitespace:'selection'}}/>
 </div>;
}

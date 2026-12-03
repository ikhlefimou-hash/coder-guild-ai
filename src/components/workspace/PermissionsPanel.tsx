import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { PERMISSIONS, type WorkspaceGrant } from '@/lib/workspace/types';
import { workspaceCall } from '@/lib/workspace/api';
import { toast } from 'sonner';
import type { WorkspaceText } from './text';
export interface WorkspaceMember {user_id:string;role:string;name:string;}
export default function PermissionsPanel({workspaceId,members,grants,text,onSaved}:{workspaceId:string;members:WorkspaceMember[];grants:WorkspaceGrant[];text:WorkspaceText;onSaved:()=>void}) {
 const eligible=members.filter(m=>m.role!=='admin');const [selected,setSelected]=useState('');const [role,setRole]=useState('custom');const [permissions,setPermissions]=useState<string[]>([]);const [busy,setBusy]=useState(false);
 function select(id:string){setSelected(id);const grant=grants.find(g=>g.user_id===id);setRole(grant?.role_name??'custom');setPermissions(grant?.permissions??[]);}
 function preset(value:string){setRole(value);setPermissions(value==='viewer'?['workspace_access','read_files']:value==='developer'?['workspace_access','read_files']:[]);}
 async function save(){setBusy(true);try{await workspaceCall({action:'permissions',workspace_id:workspaceId,user_id:selected,role_name:role,permissions});onSaved();toast.success(text.grantSaved);}catch(e){toast.error(e instanceof Error?e.message:text.error);}finally{setBusy(false);}}
 return <section className="space-y-4 border-b bg-card p-4">
  <h3 className="text-sm font-semibold">{text.permissions}</h3>
  <select aria-label={text.members} value={selected} onChange={e=>select(e.target.value)} className="h-10 w-full rounded border bg-background px-2"><option value="">{text.members}</option>{eligible.map(m=><option key={m.user_id} value={m.user_id}>{m.name}</option>)}</select>
  {selected&&<><div className="flex flex-wrap gap-2"><select aria-label={text.role} value={['custom','viewer','developer','none'].includes(role)?role:'custom'} onChange={e=>preset(e.target.value)} className="h-10 rounded border bg-background px-2"><option value="none">{text.none}</option><option value="viewer">{text.viewer}</option><option value="developer">{text.developer}</option><option value="custom">{text.custom}</option></select><Input aria-label={text.custom} className="max-w-60" value={role} onChange={e=>setRole(e.target.value)} maxLength={60}/></div>
  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">{PERMISSIONS.map(p=><label key={p} className="flex items-center gap-2 text-sm"><Checkbox checked={permissions.includes(p)} disabled={busy} onCheckedChange={checked=>setPermissions(old=>checked?[...old,p]:old.filter(value=>value!==p))}/>{text.permission[p]}</label>)}</div><Button disabled={busy||!role.trim()} onClick={()=>void save()}>{busy?text.busy:text.save}</Button></>}
 </section>;
}

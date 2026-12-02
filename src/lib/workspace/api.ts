import { FunctionsHttpError } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
export async function workspaceCall<T = Record<string,unknown>>(body: Record<string,unknown>, git=false):Promise<T> {
 const {data,error}=await supabase.functions.invoke(git?'workspace-git':'workspace',{body});
 if(error) { if(error instanceof FunctionsHttpError) { const result=await error.context.json().catch(()=>null); throw new Error(typeof result?.error==='string'?result.error:error.message); } throw error; }
 return data as T;
}
export function decodeUpdate(text:string) { return Uint8Array.from(atob(text),c=>c.charCodeAt(0)); }
export function encodeUpdate(bytes:Uint8Array) { let text=''; for(let i=0;i<bytes.length;i+=8192) text+=String.fromCharCode(...bytes.subarray(i,i+8192)); return btoa(text); }
export function pathFor(id:string,files:{id:string;name:string;parent_id:string|null}[]):string { const map=new Map(files.map(f=>[f.id,f]));const seen=new Set<string>();const parts:string[]=[];let f=map.get(id);while(f&&!seen.has(f.id)){seen.add(f.id);parts.unshift(f.name);f=f.parent_id?map.get(f.parent_id):undefined;}return parts.join('/'); }

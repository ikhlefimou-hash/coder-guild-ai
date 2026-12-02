import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
export { corsHeaders };
export function response(data: unknown, status=200) { return new Response(JSON.stringify(data), { status, headers:{...corsHeaders,'Content-Type':'application/json'} }); }
export async function clients(req: Request) {
  const url=Deno.env.get('SUPABASE_URL'), key=Deno.env.get('SUPABASE_ANON_KEY'), secret=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !key || !secret) throw new Error('Workspace service is not configured');
  const authorization=req.headers.get('Authorization'); if (!authorization) throw new Error('Sign in required');
  const userClient=createClient(url,key,{global:{headers:{Authorization:authorization}},auth:{persistSession:false}});
  const {data:{user},error}=await userClient.auth.getUser(); if(error || !user) throw new Error('Sign in required');
  return {user,userClient,admin:createClient(url,secret,{auth:{persistSession:false}})};
}
export async function allowed(admin: ReturnType<typeof createClient>, workspace: string, actor: string, permission: string) {
  const {data,error}=await admin.rpc('workspace_allowed',{_workspace:workspace,_user:actor,_permission:permission});
  if(error || data!==true) throw new Error('Workspace permission denied');
}
export function encode(bytes: Uint8Array) { let text=''; for(let i=0;i<bytes.length;i+=8192) text+=String.fromCharCode(...bytes.subarray(i,i+8192)); return btoa(text); }
export function decode(text: string) { return Uint8Array.from(atob(text),c=>c.charCodeAt(0)); }

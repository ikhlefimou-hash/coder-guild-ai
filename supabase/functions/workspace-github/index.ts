import { z } from 'npm:zod@3.25.76';
import {clients,allowed,response,corsHeaders} from '../_shared/workspace-server.ts';
import {authorizeAppUserOAuth,exchangeAppUserOAuthCode,callAsAppUser,appUserReconnectRequired,disconnectAppUser} from '../_shared/appUserConnector.ts';
import {saveConnectionKeyForUser,getConnectionKeyForUser} from '../_shared/appUserConnections.ts';
import {GITHUB_SCOPES} from '../_shared/appUserScopes.ts';
const GATEWAY_BASE_URL='https://connector-gateway.lovable.dev';
const schema=z.object({action:z.enum(['status','start','complete','repos','configure','disconnect']),workspace_id:z.string().uuid(),origin:z.string().url().optional(),code:z.string().min(1).max(4096).optional(),nonce:z.string().uuid().optional(),owner:z.string().regex(/^[a-zA-Z0-9-]{1,100}$/).optional(),repository:z.string().regex(/^[a-zA-Z0-9_.-]{1,100}$/).optional(),page:z.number().int().min(1).max(100).default(1)});
Deno.serve(async req=>{if(req.method==='OPTIONS')return new Response('ok',{headers:corsHeaders});try{
 if(req.method!=='POST')return response({error:'Method not allowed'},405);const {user,admin}=await clients(req);const parsed=schema.safeParse(await req.json());if(!parsed.success)return response({error:parsed.error.flatten()},400);const b=parsed.data;await allowed(admin,b.workspace_id,user.id,'git_access');
 if(b.action==='start'){
  if(!b.origin)throw new Error('App origin required');const origin=new URL(b.origin);if(origin.origin!==b.origin||(!['https:','http:'].includes(origin.protocol)))throw new Error('Invalid origin');const host=origin.hostname;const permitted=host==='localhost'||host==='127.0.0.1'||host.endsWith('.lovable.app')||host.endsWith('.lovableproject.com');if(!permitted)throw new Error('This origin is not approved for GitHub authorization');const client=Deno.env.get('GITHUB_APP_USER_CONNECTOR_CLIENT_API_KEY');if(!client)throw new Error('GitHub OAuth client is not configured');const nonce=crypto.randomUUID();const {error}=await admin.from('workspace_oauth_requests').insert({user_id:user.id,workspace_id:b.workspace_id,nonce});if(error)throw error;
  const returnUrl=`${origin.origin}/oauth/github/return?workspace=${b.workspace_id}&nonce=${nonce}`;
  const result=await authorizeAppUserOAuth({gatewayBaseUrl:GATEWAY_BASE_URL,connectorId:'github',appUserId:user.id,clientAPIKey:client,returnUrl,credentialsConfiguration:{scopes:GITHUB_SCOPES}});return response({authorizationUrl:result.authorizationUrl});
 }
 if(b.action==='complete'){
  if(!b.code||!b.nonce)throw new Error('OAuth code and request nonce are required');const {data:request,error}=await admin.from('workspace_oauth_requests').delete().eq('nonce',b.nonce).eq('user_id',user.id).eq('workspace_id',b.workspace_id).gte('created_at',new Date(Date.now()-600000).toISOString()).select('id').maybeSingle();if(error||!request)throw new Error('OAuth request expired or belongs to another user');
  const result=await exchangeAppUserOAuthCode(GATEWAY_BASE_URL,b.code);if(result.connectorId!=='github')throw new Error('Wrong OAuth provider');await saveConnectionKeyForUser(user.id,'github',result.connectionAPIKey);return response({connected:true});
 }
 const key=await getConnectionKeyForUser(user.id,'github');
 if(b.action==='status'){const {data:remote}=await admin.from('git_remotes').select('provider,owner,repository').eq('workspace_id',b.workspace_id).maybeSingle();return response({connected:!!key,remote});}
 if(!key)return response({connected:false});
 if(b.action==='disconnect'){await disconnectAppUser({gatewayBaseUrl:GATEWAY_BASE_URL,connectionAPIKey:key,connectorId:'github'});const {error}=await admin.from('app_user_connections').delete().eq('user_id',user.id).eq('connector_id','github');if(error)throw error;return response({connected:false});}
 if(b.action==='configure'){
  const {data:w}=await admin.from('group_workspaces').select('group_id').eq('id',b.workspace_id).single();const {data:adminRole}=await admin.rpc('is_group_admin',{_group_id:w?.group_id,_user_id:user.id});if(!adminRole)throw new Error('Only group admins configure remotes');if(!b.owner||!b.repository)throw new Error('Repository required');
 }
 const path=b.action==='configure'?`/repos/${b.owner}/${b.repository}`:`/user/repos?per_page=30&page=${b.page}&sort=updated`;
 const res=await callAsAppUser({gatewayBaseUrl:GATEWAY_BASE_URL,connectionAPIKey:key,connectorId:'github',path,requiredScopes:GITHUB_SCOPES,init:{headers:{Accept:'application/vnd.github+json'}}});if(await appUserReconnectRequired(res))return response({connected:false,reconnectRequired:true});if(!res.ok){const details=await res.text();console.error(`GitHub request failed [${res.status}]: ${details}`);return response({error:'GitHub request failed',status:res.status,details},res.status);}const provider=await res.json();
 if(b.action==='configure'){if(!provider.permissions?.push)throw new Error('Your GitHub account does not have repository write access');await allowed(admin,b.workspace_id,user.id,'git_access');const {error}=await admin.from('git_remotes').upsert({workspace_id:b.workspace_id,provider:'github',owner:b.owner,repository:b.repository,configured_by:user.id,updated_at:new Date().toISOString()});if(error)throw error;await admin.rpc('workspace_notify',{_workspace:b.workspace_id});return response({configured:true});}
 return response({connected:true,repositories:provider.map((r:{id:number;full_name:string;private:boolean;permissions?:{push:boolean}})=>({id:r.id,full_name:r.full_name,private:r.private,can_push:!!r.permissions?.push}))});
 }catch(error){return response({error:error instanceof Error?error.message:(error as {message?:string})?.message??'GitHub operation failed'},400);}});

export { PERMISSIONS, LANGUAGES, MAX_SOURCE_BYTES, validateName, validateSource, languageFor, permitted } from '../../../supabase/functions/_shared/workspace-contract';
export type { Permission } from '../../../supabase/functions/_shared/workspace-contract';
export interface WorkspaceFile { id:string; workspace_id:string; parent_id:string|null; name:string; is_folder:boolean; language:string; updated_at:string; }
export interface WorkspaceDocument {file_id:string;snapshot:string;revision:number;content:string;}
export interface WorkspaceGrant {user_id:string;role_name:string;permissions:string[];}
export interface WorkspaceSession {id:string;user_id:string;file_id:string|null;client_id:number;state:unknown;updated_at:string;}
export interface WorkspaceActivity {id:number;user_id:string;action:string;details:unknown;created_at:string;}
export interface GitCommit {oid:string;commit:{message:string;parent:string[];author:{name:string;timestamp:number}};}
export interface GitState {initialized:boolean;current?:string;branches:string[];branchHeads?:Record<string,string>;history:GitCommit[];status:[string,number,number,number][];}

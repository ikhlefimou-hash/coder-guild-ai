import { describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import git from 'isomorphic-git';
import { Volume, createFsFromVolume } from 'memfs';
import { PERMISSIONS, permitted, validateName, validateSource, MAX_SOURCE_BYTES } from './types';
describe('workspace authorization rules',()=>{
 it('gives a current group admin all 15 permissions',()=>{expect(PERMISSIONS).toHaveLength(15);for(const permission of PERMISSIONS)expect(permitted(true,true,[],permission)).toBe(true);});
 it('does not give ordinary members automatic workspace access',()=>{for(const permission of PERMISSIONS)expect(permitted(false,true,[],permission)).toBe(false);});
 it('requires workspace_access before individual permissions take effect',()=>{expect(permitted(false,true,['edit_files'],'edit_files')).toBe(false);});
 it('limits a viewer to explicitly granted read access',()=>{const grants=['workspace_access','read_files'];expect(permitted(false,true,grants,'read_files')).toBe(true);expect(permitted(false,true,grants,'edit_files')).toBe(false);expect(permitted(false,true,grants,'download_files')).toBe(false);});
 it('does not imply Git push or terminal access from editing',()=>{const grants=['workspace_access','read_files','edit_files','git_access'];expect(permitted(false,true,grants,'edit_files')).toBe(true);expect(permitted(false,true,grants,'git_push')).toBe(false);expect(permitted(false,true,grants,'terminal_access')).toBe(false);});
 it('revokes every permission when group membership ends, including admin',()=>{for(const permission of PERMISSIONS)expect(permitted(true,false,PERMISSIONS,permission)).toBe(false);});
});
describe('source upload and paths',()=>{
 it.each(['../secret.ts','a/b.ts','a\\b.py','.git','..','.','nul\0.js'])('rejects unsafe path %s',name=>{expect(()=>validateName(name)).toThrow();});
 it.each(['app.exe','x.dll','data.zip','script.sh','image.png'])('rejects unsupported upload %s',name=>{expect(()=>validateName(name)).toThrow();});
 it.each(['app.ts','app.js','app.py','app.html','app.css','data.json','README.md','query.sql'])('supports required source type %s',name=>{expect(validateName(name)).toBe(name);});
 it('limits text uploads to 256 KiB and rejects binary NUL data',()=>{expect(MAX_SOURCE_BYTES).toBe(262144);expect(validateSource('x'.repeat(262144))).toHaveLength(262144);expect(()=>validateSource('x'.repeat(262145))).toThrow();expect(()=>validateSource('text\0binary')).toThrow();});
});
describe('real collaborative documents',()=>{
 it('merges simultaneous and disconnected Yjs edits without losing either change',()=>{const seed=new Y.Doc();seed.getText('content').insert(0,'hello');const a=new Y.Doc(),b=new Y.Doc();const initial=Y.encodeStateAsUpdate(seed);Y.applyUpdate(a,initial);Y.applyUpdate(b,initial);a.getText('content').insert(0,'A ');b.getText('content').insert(5,' B');const ua=Y.encodeStateAsUpdate(a),ub=Y.encodeStateAsUpdate(b);Y.applyUpdate(a,ub);Y.applyUpdate(b,ua);expect(a.getText('content').toString()).toBe('A hello B');expect(b.getText('content').toString()).toBe('A hello B');Y.applyUpdate(a,ub);expect(a.getText('content').toString()).toBe('A hello B');});
});
describe('genuine Git object persistence',()=>{
 it('creates genuine commits and restores history from object bytes',async()=>{const vol=new Volume();const fs=createFsFromVolume(vol);const base={fs,dir:'/repo'};fs.mkdirSync('/repo');await git.init({...base,defaultBranch:'main'});fs.writeFileSync('/repo/app.ts','const version = 1;\n');await git.add({...base,filepath:'app.ts'});const oid=await git.commit({...base,message:'Initial source',author:{name:'Test developer',email:'test@example.invalid'}});expect(oid).toMatch(/^[0-9a-f]{40}$/);await git.branch({...base,ref:'feature/test'});expect(await git.listBranches(base)).toEqual(['feature/test','main']);const stored:Record<string,Uint8Array>={};function walk(path:string){for(const name of fs.readdirSync(path)){const full=path+'/'+name;if(fs.statSync(full).isDirectory())walk(full);else stored[full]=new Uint8Array(fs.readFileSync(full) as Uint8Array);}}walk('/repo/.git');const restored=createFsFromVolume(new Volume());for(const [path,bytes]of Object.entries(stored)){restored.mkdirSync(path.slice(0,path.lastIndexOf('/')),{recursive:true});restored.writeFileSync(path,bytes);}const history=await git.log({fs:restored,dir:'/repo'});expect(history[0].oid).toBe(oid);expect(history[0].commit.message.trim()).toBe('Initial source');const {blob}=await git.readBlob({fs:restored,dir:'/repo',oid,filepath:'app.ts'});expect(new TextDecoder().decode(blob)).toBe('const version = 1;\n');});
});

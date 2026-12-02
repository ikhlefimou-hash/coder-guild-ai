export const PERMISSIONS = ['workspace_access','read_files','edit_files','create_files','delete_files','upload_files','download_files','terminal_access','git_access','git_commit','git_branch','git_merge','git_push','git_pull','manage_members'] as const;
export type Permission = typeof PERMISSIONS[number];
export const LANGUAGES = ['typescript','javascript','python','html','css','json','markdown','sql','plaintext'] as const;
export const MAX_SOURCE_BYTES = 262144;
const extensions: Record<string,string> = {ts:'typescript',tsx:'typescript',js:'javascript',jsx:'javascript',py:'python',html:'html',css:'css',json:'json',md:'markdown',sql:'sql',txt:'plaintext',yaml:'plaintext',yml:'plaintext',toml:'plaintext',gitignore:'plaintext'};
export function validateName(name: string, folder = false) {
  if (!name || name.length > 120 || name !== name.trim() || /[\\/\x00-\x1f\x7f]/.test(name) || ['.','..','.git'].includes(name.toLowerCase())) throw new Error('Invalid file or folder name');
  if (!folder && !Object.keys(extensions).some(ext => name.toLowerCase().endsWith('.'+ext))) throw new Error('Only supported text source files are allowed');
  return name;
}
export function languageFor(name: string) { return extensions[name.split('.').pop()?.toLowerCase() ?? ''] ?? 'plaintext'; }
export function validateSource(text: string) {
  if (new TextEncoder().encode(text).length > MAX_SOURCE_BYTES) throw new Error('Source files are limited to 256 KiB');
  if (text.includes('\0')) throw new Error('Binary files are not allowed');
  return text;
}
export function validGrant(permissions: string[]) { return permissions.every(p => (PERMISSIONS as readonly string[]).includes(p)); }
export function permitted(isAdmin: boolean, isMember: boolean, grants: readonly string[], permission: Permission) { return isMember && (isAdmin || (grants.includes('workspace_access') && grants.includes(permission))); }

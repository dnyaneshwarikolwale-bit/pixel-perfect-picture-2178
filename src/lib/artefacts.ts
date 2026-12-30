export type Account = { email: string; service: string; device: string; folder: string; lastSync: string };
export type Activity = { time: string; action: string; file: string; service: string; source: string; line: number };
export type CachedFile = { name: string; status: string; size: string; lastSeen: string; service: string };
export type Evidence = { accounts: Account[]; activities: Activity[]; files: CachedFile[]; sources: string[]; warnings: string[] };
export const emptyEvidence = (): Evidence => ({ accounts: [], activities: [], files: [], sources: [], warnings: [] });
export const team = [
  { name: 'Dnyaneshwari Kolwale', role: 'Team Leader and Developer', initials: 'DK' },
  { name: 'Pranita', role: 'Functional Testing and Validation', initials: 'PR' },
  { name: 'Shravani', role: 'Scenario Testing and Results', initials: 'SH' },
];
export const samples = {
  'Sync Log': `[2026-12-28 09:12:04] service=Google Drive account=alex.mercer@gmail.com device=DESKTOP-7K2 sync_folder=C:\\Users\\Alex\\Google Drive
[2026-12-28 09:14:22] service=Google Drive action=upload file=Q4_Financials.xlsx size=2.4 MB
[2026-12-28 09:18:10] service=OneDrive account=a.mercer@corp.local device=DESKTOP-7K2 action=download file=Client_DB_Dump.sql size=18.6 MB
[2026-12-28 09:23:41] service=Dropbox account=alex.mercer@proton.me device=DESKTOP-7K2 action=sync file=Project_Phoenix.pdf size=4.2 MB
[2026-12-28 09:27:06] service=Google Drive action=delete file=Deleted_Notes.txt size=12 KB
[2026-12-28 09:31:18] service=OneDrive action=rename file=Meeting_Notes.docx size=840 KB
[2026-12-28 09:35:02] service=Google Drive action=download file=Q4_Financials.xlsx size=2.4 MB
[2026-12-28 09:42:15] service=Dropbox action=upload file=Project_Phoenix.pdf size=4.2 MB`,
  Cache: JSON.stringify({ service: 'Dropbox', account: 'alex.mercer@proton.me', device: 'DESKTOP-7K2', files: [{ file: 'Project_Phoenix.pdf', status: 'cached', size: '4.2 MB', time: '2026-12-28 09:44:03' }, { file: 'Brand_Assets.zip', status: 'cached', size: '32.1 MB', time: '2026-12-28 09:40:12' }] }, null, 2),
  Config: `[Google Drive]\nemail=alex.mercer@gmail.com\ndevice=DESKTOP-7K2\nsync_folder=C:\\Users\\Alex\\Google Drive\nlast_sync=2026-12-28 09:35:02\n\n[OneDrive]\nemail=a.mercer@corp.local\ndevice=DESKTOP-7K2\nsync_folder=C:\\Users\\Alex\\OneDrive\nlast_sync=2026-12-28 09:31:18\n\n[Dropbox]\nemail=alex.mercer@proton.me\ndevice=DESKTOP-7K2\nsync_folder=C:\\Users\\Alex\\Dropbox\nlast_sync=2026-12-28 09:44:03`,
};
const serviceOf = (text: string) => /google[ _-]?drive|gdrive/i.test(text) ? 'Google Drive' : /onedrive/i.test(text) ? 'OneDrive' : /dropbox/i.test(text) ? 'Dropbox' : '';
const timeOf = (text: string) => text.match(/\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?/)?.[0] ?? '';
const field = (text: string, names: string) => text.match(new RegExp(`(?:^|[\\s,;{])(?:${names})[\\s"']*[:=][\\s"']*([^\\n,;"'}]+)`, 'i'))?.[1]?.trim().replace(/\s+(?:\w+)\s*[:=].*$/, '') ?? '';
function jsonLines(value: unknown, inherited: Record<string, string> = {}): string[] {
  if (Array.isArray(value)) return value.flatMap(v => jsonLines(v, inherited));
  if (!value || typeof value !== 'object') return [];
  const scalars = { ...inherited };
  const children: unknown[] = [];
  for (const [key, val] of Object.entries(value)) {
    if (val !== null && typeof val === 'object') children.push(val);
    else if (val !== null) scalars[key] = String(val);
  }
  const line = Object.entries(scalars).map(([key, val]) => `${key}=${val}`).join('; ');
  return [line, ...children.flatMap(v => jsonLines(v, scalars))];
}
export function parseArtefacts(text: string, source = 'Pasted text'): Evidence {
  const result = emptyEvidence();
  result.sources = [source];
  let lines = text.split(/\r?\n/);
  if (/^\s*[\[{]/.test(text) && !/^\s*\[\d{4}-/.test(text)) {
    try { lines = jsonLines(JSON.parse(text)); } catch { if (/^\s*\{/.test(text) || source.endsWith('.json')) result.warnings.push('Invalid JSON. Recoverable text was scanned instead.'); }
  }
  let service = 'Unknown', device = 'Not recorded', folder = 'Not recorded', currentEmails: string[] = [];
  for (const [index, line] of lines.entries()) {
    const nextService = serviceOf(line);
    if (nextService && nextService !== service) { service = nextService; currentEmails = []; folder = 'Not recorded'; device = 'Not recorded'; }
    device = field(line, 'device|device_name|hostname|computer') || device;
    folder = field(line, 'sync_folder|sync_path|folder|root_path') || folder;
    const time = timeOf(line);
    const emails = line.match(/[\w.+%-]+@[\w.-]+\.[a-z]{2,}/gi) ?? [];
    if (emails.length) currentEmails = emails;
    for (const email of currentEmails) {
      let account = result.accounts.find(a => a.email === email && a.service === service);
      if (!account) { account = { email, service, device, folder, lastSync: time || 'Not recorded' }; result.accounts.push(account); }
      if (device !== 'Not recorded') account.device = device;
      if (folder !== 'Not recorded') account.folder = folder;
      if (time && (account.lastSync === 'Not recorded' || time > account.lastSync)) account.lastSync = time;
    }
    const fileField = field(line, 'file|filename|file_name|name|path');
    const filenames = fileField ? [fileField.replace(/^.*[\\/]/, '')] : [...line.matchAll(/(?:[A-Za-z0-9_-]+\.)+(?:xlsx?|docx?|pdf|sql|txt|zip|csv|png|jpe?g|pptx|json|mp4|log)\b/gi)].map(m => m[0]);
    const actionRaw = line.match(/\b(upload(?:ed|ing)?|download(?:ed|ing)?|delet(?:e|ed|ing)|remov(?:e|ed)|renam(?:e|ed|ing)|sync(?:ed|ing|hronized)?|cache(?:d)?)\b/i)?.[0]?.toLowerCase() ?? '';
    const action = actionRaw.startsWith('upload') ? 'Upload' : actionRaw.startsWith('download') ? 'Download' : /^(delet|remov)/.test(actionRaw) ? 'Delete' : actionRaw.startsWith('renam') ? 'Rename' : actionRaw.startsWith('sync') ? 'Sync' : actionRaw.startsWith('cache') ? 'Cache' : '';
    const size = field(line, 'size|file_size|bytes') || line.match(/\b\d+(?:\.\d+)?\s*(?:KB|MB|GB|bytes)\b/i)?.[0] || 'Not recorded';
    for (const file of new Set(filenames)) {
      if (action && action !== 'Cache') result.activities.push({ time: time || 'Not recorded', action, file, service, source, line: index + 1 });
      const status = action === 'Delete' ? 'Deleted' : 'Cached';
      const previous = result.files.find(f => f.name === file && f.service === service);
      if (!previous) result.files.push({ name: file, status, size, lastSeen: time || 'Not recorded', service });
      else if (!time || previous.lastSeen === 'Not recorded' || time >= previous.lastSeen) Object.assign(previous, { status, size: size === 'Not recorded' ? previous.size : size, lastSeen: time || previous.lastSeen });
    }
  }
  // Presence inferred from transfer records is separated from explicit cache evidence in the report notes.
  return result;
}
export function mergeEvidence(...results: Evidence[]): Evidence {
  const merged = emptyEvidence();
  for (const result of results) {
    merged.sources.push(...result.sources);
    merged.warnings.push(...result.warnings);
    for (const a of result.accounts) {
      const existing = merged.accounts.find(v => v.email === a.email && v.service === a.service);
      if (!existing) merged.accounts.push({ ...a });
      else { if (a.device !== 'Not recorded') existing.device = a.device; if (a.folder !== 'Not recorded') existing.folder = a.folder; if (a.lastSync !== 'Not recorded' && (existing.lastSync === 'Not recorded' || a.lastSync > existing.lastSync)) existing.lastSync = a.lastSync; }
    }
    for (const a of result.activities) if (!merged.activities.some(v => v.time === a.time && v.file === a.file && v.action === a.action && v.service === a.service)) merged.activities.push(a);
    for (const f of result.files) {
      const existing = merged.files.find(v => v.name === f.name && v.service === f.service);
      if (!existing) merged.files.push({ ...f });
      else if (f.lastSeen !== 'Not recorded' && (existing.lastSeen === 'Not recorded' || f.lastSeen >= existing.lastSeen)) Object.assign(existing, f);
    }
  }
  merged.sources = [...new Set(merged.sources)];
  merged.activities.sort((a, b) => b.time.localeCompare(a.time));
  return merged;
}
export const sampleEvidence = () => mergeEvidence(...Object.entries(samples).map(([name, text]) => parseArtefacts(text, `Sample ${name}`)));
export function makeReport(evidence: Evidence, hash: string, sample: boolean, investigation?: { name: string; caseNumber: number }): string {
  return `CLOUDTRACE | STRUCTURED FORENSIC REPORT\nPS-19 · Cloud Storage Artefact Identification Prototype\nGenerated: ${new Date().toISOString()}\n${investigation ? `Investigation: ${investigation.name} | CT–${String(investigation.caseNumber).padStart(3, '0')}\n` : ''}Evidence: ${sample ? 'Demonstration samples' : 'User-provided artefacts'}\nSources: ${evidence.sources.join(', ') || 'None'}\nSHA-256 (last analysed input): ${hash || 'Not calculated'}\n\nSUMMARY\nAccounts: ${evidence.accounts.length} | Activities: ${evidence.activities.length} | Cached files: ${evidence.files.filter(f => f.status === 'Cached').length} | Deleted files: ${evidence.files.filter(f => f.status === 'Deleted').length}\n\nACCOUNTS\n${evidence.accounts.map(a => `${a.email} | ${a.service} | ${a.device} | Last sync: ${a.lastSync} | Folder: ${a.folder}`).join('\n') || 'No accounts identified.'}\n\nACTIVITY\n${evidence.activities.map(a => `${a.time} | ${a.action} | ${a.file} | ${a.service} | ${a.source}:${a.line}`).join('\n') || 'No activities identified.'}\n\nCACHED & DELETED FILES\n${evidence.files.map(f => `${f.name} | ${f.status} | ${f.size} | ${f.lastSeen} | ${f.service}`).join('\n') || 'No files identified.'}\n\nINTERPRETATION & LIMITATIONS\nContent-based indicators only, not proof of remote account access or physical file recovery. Cached includes file presence inferred from sync/transfer records. Deleted means a deletion indicator, not confirmed remote deletion. Timestamps retain source formatting; missing values are not inferred. SHA-256 fingerprints the last input, not every collected source. Raw artefacts are parsed locally. Extracted indicators and reports are stored in Lovable Cloud in a private browser workspace. JSON source line numbers refer to flattened records.\n${evidence.warnings.join('\n')}\n\nTEAM GREENLYTE\n${team.map(t => `${t.name} — ${t.role}`).join('\n')}\n`;
}

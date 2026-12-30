import { getCookie, setCookie, setResponseHeader } from '@tanstack/react-start/server';
import { supabaseAdmin } from '@/integrations/supabase/client.server';
import type { Tables, Json } from '@/integrations/supabase/types';
import { canAccessInvestigation, type Investigation, type Workspace } from './investigations';
import { makeReport, type Evidence } from './artefacts';
const cookieName = 'cloudtrace-workspace-v1';
const activeName = 'cloudtrace-investigation-v1';
const cookieOptions = { httpOnly: true, secure: true, sameSite: 'none' as const, partitioned: true, path: '/', maxAge: 60 * 60 * 24 * 365 };
export async function workspaceKey(create = false) {
  setResponseHeader('Cache-Control', 'private, no-store');
  let token = getCookie(cookieName);
  if (!token || !/^[a-f0-9]{64}$/.test(token)) {
    if (!create) throw new Error('Your private workspace session is unavailable. Refresh the page, or open the app in its own tab.');
    token = Array.from(crypto.getRandomValues(new Uint8Array(32)), b => b.toString(16).padStart(2,'0')).join('');
    setCookie(cookieName, token, cookieOptions);
  }
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2,'0')).join('');
}
export function selectInvestigation(id: string) { setCookie(activeName, id, cookieOptions); }
const summary = (r: Pick<Tables<'investigations'>,'id'|'case_number'|'name'|'description'|'status'|'is_sample'|'created_at'|'updated_at'>): Investigation => ({ id: r.id, caseNumber: r.case_number, name: r.name, description: r.description, status: r.status, sample: r.is_sample, createdAt: r.created_at, updatedAt: r.updated_at });
function fail(error: unknown, message = 'Lovable Cloud could not complete this request. Please try again.') { if (error) throw new Error(message); }
export async function ownedInvestigation(id: string, key: string, write = false) {
  // Scope before reading; a caller's ID never grants access to another private workspace.
  const { data, error } = await supabaseAdmin.from('investigations').select('*').eq('id',id).or(write ? `workspace_key_hash.eq.${key}` : `workspace_key_hash.eq.${key},is_sample.eq.true`).maybeSingle();
  fail(error);
  if (!data || !canAccessInvestigation(data, key, write)) throw new Error('This investigation is not available in your private workspace.');
  return data;
}
async function allRows<T>(fetchPage: (offset: number) => PromiseLike<{ data: T[] | null; error: unknown }>): Promise<T[]> {
  const rows: T[] = [];
  // Continue by actual rows received, even if the project API cap is less than 500.
  for (;;) {
    const { data, error } = await fetchPage(rows.length); fail(error);
    if (!data?.length) return rows;
    rows.push(...data);
    if (rows.length > 5000) throw new Error('This investigation exceeds 5000 records per category. Split the evidence into another investigation.');
  }
}
export async function readEvidence(parent: Tables<'investigations'>): Promise<Evidence> {
  const id = parent.id;
  const [accounts, files, activities] = await Promise.all([
    allRows(offset => supabaseAdmin.from('cloud_accounts').select('id,email,service,device,sync_folder,last_sync').eq('investigation_id',id).order('id').range(offset,offset+499)),
    allRows(offset => supabaseAdmin.from('findings').select('id,file_name,status,size,last_seen,service').eq('investigation_id',id).order('id').range(offset,offset+499)),
    allRows(offset => supabaseAdmin.from('activity_logs').select('id,event_time,action,file_name,service,source,source_line').eq('investigation_id',id).order('event_time',{ascending:false}).order('id').range(offset,offset+499)),
  ]);
  const serviceOrder = ['Google Drive','OneDrive','Dropbox'];
  accounts.sort((a,b) => serviceOrder.indexOf(a.service)-serviceOrder.indexOf(b.service) || a.email.localeCompare(b.email));
  return { accounts: accounts.map(a => ({ email:a.email, service:a.service, device:a.device, folder:a.sync_folder, lastSync:a.last_sync })), files: files.map(f => ({ name:f.file_name,status:f.status,size:f.size,lastSeen:f.last_seen,service:f.service })), activities: activities.map(a => ({ time:a.event_time,action:a.action,file:a.file_name,service:a.service,source:a.source,line:a.source_line })), sources:parent.sources, warnings:parent.warnings };
}
export async function readWorkspace(key: string, selected?: string): Promise<Workspace> {
  const { data, error } = await supabaseAdmin.from('investigations').select('id,case_number,name,description,status,is_sample,created_at,updated_at').or(`workspace_key_hash.eq.${key},is_sample.eq.true`).order('created_at',{ascending:false}).order('id').limit(201);
  fail(error);
  if (!data?.length) throw new Error('No investigation is available. Please try again.');
  const id = selected || getCookie(activeName);
  const current = data.find(r => r.id === id) ?? data[0];
  if (!current) throw new Error('Investigation unavailable.');
  const parent = await ownedInvestigation(current.id,key);
  const { data: sample, error: sampleError } = await supabaseAdmin.from('investigations').select('sample_artefacts').eq('is_sample',true).order('case_number').limit(1).maybeSingle(); fail(sampleError);
  const samples: Record<string,string> = {};
  if (sample?.sample_artefacts && typeof sample.sample_artefacts === 'object' && !Array.isArray(sample.sample_artefacts)) for (const [name,value] of Object.entries(sample.sample_artefacts)) if (typeof value === 'string') samples[name] = value;
  return { investigations:data.map(summary), investigation:summary(parent), evidence:await readEvidence(parent), hash:parent.last_hash, report:parent.report_text, samples };
}
export async function createInvestigation(key: string) {
  const { count, error: countError } = await supabaseAdmin.from('investigations').select('id',{ count:'exact',head:true }).eq('workspace_key_hash',key); fail(countError);
  if ((count ?? 0) >= 200) throw new Error('This private workspace has reached 200 investigations.');
  const { data, error } = await supabaseAdmin.from('investigations').insert({ workspace_key_hash:key, name:`Investigation ${(count ?? 0)+1}` }).select('id').single(); fail(error);
  if (!data) throw new Error('Investigation could not be created.');
  selectInvestigation(data.id); return readWorkspace(key,data.id);
}
export async function saveEvidence(key: string, id: string, evidence: Evidence, hash: string) {
  await ownedInvestigation(id,key);
  const { data, error } = await supabaseAdmin.rpc('cloudtrace_save_evidence',{ p_id:id,p_workspace:key,p_evidence:evidence as unknown as Json,p_hash:hash });
  fail(error,'The evidence could not be saved. No partial analysis was committed. Check the 5000-record limit and try again.');
  if (!data) throw new Error('The evidence could not be saved.');
  selectInvestigation(data); return readWorkspace(key,data);
}
export async function clearEvidence(key: string,id: string) {
  const parent = await ownedInvestigation(id,key);
  if (parent.is_sample) return createInvestigation(key);
  const { error } = await supabaseAdmin.rpc('cloudtrace_clear_evidence',{p_id:id,p_workspace:key}); fail(error);
  return readWorkspace(key,id);
}
export async function generateReport(key: string,id: string) {
  let parent = await ownedInvestigation(id,key);
  // Keep the global demonstration immutable: reports on it get a private saved copy.
  if (parent.is_sample) {
    const { data, error } = await supabaseAdmin.rpc('cloudtrace_copy_sample',{p_id:id,p_workspace:key}); fail(error);
    if (!data) throw new Error('The sample investigation could not be copied.');
    selectInvestigation(data); parent = await ownedInvestigation(data,key,true);
  }
  const evidence = await readEvidence(parent);
  const report = makeReport(evidence,parent.last_hash,parent.sources.every(s => s.startsWith('Sample ')), { name:parent.name,caseNumber:parent.case_number });
  const { error } = await supabaseAdmin.from('investigations').update({report_text:report,report_generated_at:new Date().toISOString(),updated_at:new Date().toISOString()}).eq('id',parent.id).eq('workspace_key_hash',key); fail(error);
  return readWorkspace(key,parent.id);
}

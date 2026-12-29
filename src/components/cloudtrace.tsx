import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useRouterState } from '@tanstack/react-router';
import { Activity, ArrowDownToLine, ArrowRight, ArrowUpRight, Check, CheckCheck, ChevronRight, Cloud, Copy, Database, FileClock, FileSearch, FileText, Fingerprint, Folder, FolderOpen, HardDrive, LayoutDashboard, LoaderCircle, Menu, Monitor, MoreHorizontal, Plus, RotateCcw, Search, ShieldCheck, Sparkles, Terminal, Trash2, Upload, Users, X } from 'lucide-react';
import { emptyEvidence, makeReport, mergeEvidence, parseArtefacts, sampleEvidence, samples, team, type Evidence } from '@/lib/artefacts';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

type Store = { evidence: Evidence; sample: boolean; hash: string; report: string; ready: boolean; notice: string; setNotice: (v: string) => void; analyse: (text: string, source: string) => Promise<void>; reset: () => void; loadDemo: () => void; generate: () => void };
const TraceContext = createContext<Store | null>(null);
export function useTrace() { const context = useContext(TraceContext); if (!context) throw new Error('CloudTrace context missing'); return context; }
export function TraceProvider({ children }: { children: ReactNode }) {
  const [evidence, setEvidence] = useState<Evidence>(sampleEvidence);
  const [sample, setSample] = useState(true);
  const [hash, setHash] = useState('');
  const [report, setReport] = useState('');
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState('');
  useEffect(() => setReady(true), []);
  const analyse = async (text: string, source: string) => {
    const parsed = parseArtefacts(text, source);
    if (!parsed.accounts.length && !parsed.files.length && !parsed.activities.length) { setNotice('No recognised indicators found. Try a sample or check the artefact content.'); return; }
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    setHash(Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join(''));
    setEvidence(previous => mergeEvidence(sample ? emptyEvidence() : previous, parsed));
    setSample(false); setReport('');
    setNotice(`Analysis complete. ${parsed.accounts.length} accounts, ${parsed.activities.length} activities and ${parsed.files.length} file indicators extracted.${parsed.warnings.length ? ` ${parsed.warnings.join(' ')}` : ''}`);
  };
  const reset = () => { setEvidence(emptyEvidence()); setSample(false); setHash(''); setReport(''); setNotice('Workspace cleared. Ready for new evidence.'); };
  const loadDemo = () => { setEvidence(sampleEvidence()); setSample(true); setHash(''); setReport(''); setNotice('Demonstration evidence loaded. These are fictional sample artefacts.'); };
  const generate = () => { setReport(makeReport(evidence, hash, sample)); setNotice('Structured report generated from all current evidence.'); };
  return <TraceContext.Provider value={{ evidence, sample, hash, report, ready, notice, setNotice, analyse, reset, loadDemo, generate }}>{children}</TraceContext.Provider>;
}
const navigation = [
  { to: '/', name: 'Dashboard', icon: LayoutDashboard },
  { to: '/analysis', name: 'Artefact Analysis', icon: FileSearch },
  { to: '/accounts', name: 'Accounts', icon: Users },
  { to: '/activity', name: 'Activity Timeline', icon: Activity },
  { to: '/files', name: 'Cached Files', icon: FolderOpen },
  { to: '/report', name: 'Structured Report', icon: FileText },
  { to: '/team', name: 'Team', icon: Users },
] as const;
export function TraceShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: s => s.location.pathname });
  const current = navigation.find(n => n.to === pathname)?.name ?? 'Workspace';
  const [open, setOpen] = useState(false);
  const { sample, evidence, notice, setNotice, ready, loadDemo } = useTrace();
  return <div className="trace-app">
    {open && <button className="sidebar-scrim" aria-label="Close navigation" onClick={() => setOpen(false)} />}
    <aside className={`trace-sidebar ${open ? 'is-open' : ''}`}>
      <Link to="/" className="brand" onClick={() => setOpen(false)}><span className="brand-symbol"><Cloud size={23} strokeWidth={1.8} /><span /></span><span>Cloud<span className="brand-accent">Trace</span><small>FOLLOW THE DIGITAL FOOTPRINT.</small></span></Link>
      <div className="workspace-label">WORKSPACE <span>PS–19</span></div>
      <nav aria-label="Main navigation">{navigation.map(({ to, name, icon: Icon }) => <Link key={to} to={to} onClick={() => setOpen(false)} className={`nav-item ${pathname === to ? 'active' : ''}`}><Icon size={18} /><span>{name}</span>{pathname === to && <span className="nav-dot" />}</Link>)}</nav>
      <div className="sidebar-bottom"><div className="privacy-note"><ShieldCheck size={20} /><strong>Local. Private. Secure.</strong><p>Your evidence never leaves<br />this browser.</p><span className="privacy-chip"><span className="status-dot" /> CLIENT-SIDE ANALYSIS</span></div><Link to="/team" className="sidebar-team"><span className="team-logo">G</span><span>Team Greenlyte<small>Forensics & Cloud</small></span><ChevronRight size={16} /></Link></div>
    </aside>
    <div className="trace-main">
      <header className="topbar"><div className="breadcrumb"><button className="mobile-menu icon-button" aria-label="Open navigation" onClick={() => setOpen(true)}><Menu size={20} /></button><span>Workspace</span><ChevronRight size={13} /><strong>{current}</strong></div><div className="topbar-right"><span className="session-status"><span className="status-dot" /> Local session</span><span className="topbar-divider" /><span className="user-avatar">G</span></div></header>
      <main className="page-content" data-testid={ready ? 'workspace-ready' : 'workspace-loading'}>{children}</main>
      <footer className="app-footer"><span><ShieldCheck size={13} /> Processed locally. No evidence is uploaded.</span><span>CloudTrace <span className="footer-dot">·</span> PS–19 <span className="footer-dot">·</span> <Link to="/team">Team Greenlyte</Link></span></footer>
    </div>
    {notice && <div role="status" className="toast"><CheckCheck size={20} /><span>{notice}</span><button className="icon-button" aria-label="Dismiss notification" onClick={() => setNotice('')}><X size={16} /></button></div>}
  </div>;
}
export function PageHeading({ title, description, children, eyebrow = 'FORENSIC WORKSPACE' }: { title: string; description: string; children?: ReactNode; eyebrow?: string }) {
  return <div className="page-heading"><div><div className="eyebrow"><span />{eyebrow}</div><h1>{title}</h1><p>{description}</p></div><div className="heading-actions">{children}</div></div>;
}
export function Service({ name }: { name: string }) { return <span className="service"><span className={`service-symbol ${name === 'Google Drive' ? 'drive' : name === 'OneDrive' ? 'onedrive' : 'dropbox'}`}>{name === 'Google Drive' ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3h8l8 14h-8Z" /><path d="M8 3 0 17l4 7 8-14Z" /><path d="m0 17 4 7h16l4-7Z" /></svg> : name === 'OneDrive' ? <Cloud size={18} fill="currentColor" /> : <Database size={15} />}</span>{name}</span>; }
export function Badge({ value }: { value: string }) { return <span className={`status-badge badge-${value.toLowerCase()}`}><span />{value}</span>; }
export function Empty({ title = 'No evidence found', text = 'Load a sample or analyse an artefact to populate this view.' }: { title?: string; text?: string }) { return <div className="empty-state"><FileSearch size={29} /><h3>{title}</h3><p>{text}</p><Link to="/analysis" className="text-link">Go to Artefact Analysis <ArrowRight size={14} /></Link></div>; }
export function Panel({ title, subtitle, children, action, className = '' }: { title: string; subtitle?: string; children: ReactNode; action?: ReactNode; className?: string }) { return <section className={`panel ${className}`}><div className="panel-heading"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>{action}</div>{children}</section>; }
export function StatCards() {
  const { evidence } = useTrace();
  const stats = [{ label: 'Accounts Found', count: evidence.accounts.length, icon: Users, tone: 'green', detail: 'Across cloud services', to: '/accounts' }, { label: 'Recent Activities', count: evidence.activities.length, icon: Activity, tone: 'blue', detail: 'Extracted activity indicators', to: '/activity' }, { label: 'Cached Files', count: evidence.files.filter(f => f.status === 'Cached').length, icon: Folder, tone: 'purple', detail: 'File presence indicators', to: '/files' }, { label: 'Deleted Files', count: evidence.files.filter(f => f.status === 'Deleted').length, icon: Trash2, tone: 'orange', detail: 'Deletion indicators found', to: '/files' }] as const;
  return <div className="stats-grid">{stats.map(({ label, count, icon: Icon, tone, detail, to }) => <Link to={to} className={`stat-card tone-${tone}`} key={label}><div className="stat-top"><span>{label}</span><span className="stat-icon"><Icon size={19} /></span></div><div className="stat-number">{String(count).padStart(2, '0')}<svg className="sparkline" viewBox="0 0 88 33" aria-hidden="true"><path d="M1 30 13 25 24 27 36 17 48 20 61 9 74 12 86 2" /></svg></div><div className="stat-detail"><span className="small-dot" />{detail}<ArrowUpRight size={13} /></div></Link>)}</div>;
}
export function ActivityTable({ compact = false, query = '', filter = 'All actions' }: { compact?: boolean; query?: string; filter?: string }) {
  const { evidence } = useTrace();
  const rows = evidence.activities.filter(a => `${a.time} ${a.action} ${a.file} ${a.service}`.toLowerCase().includes(query.toLowerCase()) && (filter === 'All actions' || a.action === filter));
  const visible = compact ? rows.slice(0, 5) : rows;
  if (!visible.length) return <Empty title={query || filter !== 'All actions' ? 'No matching activity' : 'No activity indicators'} />;
  return <div className="table-scroll"><table><thead><tr><th>TIMESTAMP</th><th>ACTION</th><th>FILE NAME</th><th>CLOUD SERVICE</th>{!compact && <th>SOURCE</th>}</tr></thead><tbody>{visible.map((a, i) => <tr key={`${a.time}-${a.file}-${i}`}><td className="time-cell"><span>{a.time === 'Not recorded' ? a.time : a.time.split(/[T ]/)[1]?.replace(/Z$/, '')}</span><small>{a.time === 'Not recorded' ? '—' : a.time.slice(0, 10)}</small></td><td><Badge value={a.action} /></td><td><span className="file-cell"><FileText size={15} />{a.file}</span></td><td><Service name={a.service} /></td>{!compact && <td className="muted-text">{a.source}:{a.line}</td>}</tr>)}</tbody></table></div>;
}
export function DashboardPage() {
  const { evidence, sample, loadDemo, reset, generate } = useTrace();
  return <><PageHeading title="Investigation overview" description="Uncover the story behind your cloud storage artefacts."><button className="button secondary" onClick={loadDemo}><Database size={16} />Load Sample Data</button><Link to="/analysis" className="button primary"><Plus size={17} />New Analysis</Link></PageHeading>
    <div className="case-strip"><div><span className="case-icon"><FolderOpen size={16} /></span><strong>Cloud storage investigation</strong><span className="case-tag">CASE CT–001</span></div><span className="case-mode"><span className="status-dot" />{sample ? 'Sample evidence loaded' : evidence.sources.length ? `${evidence.sources.length} sources analysed` : 'Awaiting evidence'}<span className="case-separator">|</span>Session workspace</span></div>
    <StatCards />
    <div className="dashboard-grid"><Panel title="Cloud accounts" subtitle="Identities recovered from local artefacts" action={<Link to="/accounts" className="text-link">View all <ArrowRight size={14} /></Link>}>
      {evidence.accounts.length ? <div className="account-cards">{evidence.accounts.slice(0, 3).map((a, i) => <Link to="/accounts" key={`${a.email}-${a.service}`} className="account-row"><span className={`account-avatar account-color-${i % 3}`}><ServiceIcon name={a.service} /></span><div><strong>{a.email}</strong><span>{a.service}<span className="inline-dot">·</span><Monitor size={11} />{a.device}</span></div><ChevronRight size={15} /></Link>)}</div> : <Empty title="No accounts identified" />}
      <div className="panel-note"><ShieldCheck size={13} /><span>Identified from sync logs & client configurations</span></div>
    </Panel><Panel title="Activity breakdown" subtitle="A closer look at extracted file operations" action={<span className="mini-label">THIS SESSION</span>}>
      <div className="breakdown"><div className="donut" style={{ '--segments': donutSegments(evidence) } as React.CSSProperties}><div><strong>{evidence.activities.length}</strong><span>activities</span></div></div><div className="chart-legend">{['Upload', 'Download', 'Sync', 'Delete', 'Rename'].map((a, i) => <div key={a}><span className={`legend-dot legend-${i}`} /><span>{a}</span><strong>{evidence.activities.filter(v => v.action === a).length}</strong></div>)}</div></div>
    </Panel></div>
    <Panel title="Recent activity" subtitle="The latest traces, in chronological order" action={<Link to="/activity" className="text-link">View timeline <ArrowRight size={14} /></Link>} className="recent-panel"><ActivityTable compact /><div className="table-footer"><span>Showing {Math.min(5, evidence.activities.length)} of {evidence.activities.length} activities</span><span><span className="status-dot" />Extracted from artefact content</span></div></Panel>
    <div className="dashboard-bottom"><div className="report-callout"><span className="callout-icon"><FileText size={24} /></span><div><span className="eyebrow">FROM EVIDENCE TO INSIGHT</span><h2>Your findings. One structured report.</h2><p>Bring accounts, activity and cached files into a clear, exportable record.</p></div><Link to="/report" onClick={generate} className="button secondary">Generate Report<ArrowRight size={15} /></Link></div><button className="reset-link" onClick={reset}><RotateCcw size={14} />Clear workspace</button></div>
  </>;
}
function ServiceIcon({ name }: { name: string }) { return name === 'Google Drive' ? <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="m8 3 8 0 8 14-4 7H4L0 17Zm0 0 8 14m-16 0h24m-12-7L4 24" fill="none" stroke="currentColor" strokeWidth="1.7" /></svg> : name === 'OneDrive' ? <Cloud size={23} /> : <Database size={21} />; }
function donutSegments(e: Evidence) { const colors = ['var(--primary)', 'var(--info)', 'var(--violet)', 'var(--warning)', 'var(--subtle)']; let at = 0; return e.activities.length ? `conic-gradient(${['Upload', 'Download', 'Sync', 'Delete', 'Rename'].map((a, i) => { const start = at; at += e.activities.filter(v => v.action === a).length / e.activities.length * 100; return `${colors[i]} ${start}% ${at}%`; }).join(',')})` : 'var(--border)'; }
export function AnalysisPage() {
  const { analyse, hash, reset, setNotice, evidence, sample } = useTrace();
  const [text, setText] = useState(''); const [source, setSource] = useState('Pasted text'); const [busy, setBusy] = useState(false); const [dragging, setDragging] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const loadFile = async (file: File | undefined) => {
    if (!file) return;
    if (!/\.(log|txt|json|ini|cfg)$/i.test(file.name)) { setNotice('Unsupported file. Choose .log, .txt, .json, .ini or .cfg.'); return; }
    if (file.size > 5 * 1024 * 1024) { setNotice('File is too large. Maximum artefact size is 5 MB.'); return; }
    try { setText(await file.text()); setSource(file.name); setNotice(`${file.name} loaded. Select Analyse Artefact to extract its contents.`); } catch { setNotice('This file could not be read. Try a different artefact.'); }
  };
  const run = async () => { if (!text.trim()) { setNotice('Add artefact content before analysing.'); return; } setBusy(true); try { await analyse(text, source); } catch { setNotice('Analysis could not finish. Try again with a smaller artefact.'); } finally { setBusy(false); } };
  const copy = async () => { try { await navigator.clipboard.writeText(hash); setNotice('SHA-256 copied to clipboard.'); } catch { setNotice('Clipboard access unavailable. Select the hash text to copy it manually.'); } };
  return <><PageHeading title="Artefact analysis" description="Read inside the evidence. Extract accounts, file activity and digital traces." eyebrow="CONTENT-BASED EXTRACTION"><button className="button secondary" onClick={() => { reset(); setText(''); setSource('Pasted text'); }}><RotateCcw size={15} />Clear</button></PageHeading>
    <div className="analysis-layout"><div><Panel title="Add your evidence" subtitle="Upload a local artefact or paste its raw content" action={<span className="local-pill"><ShieldCheck size={12} />LOCAL ONLY</span>}>
    <input ref={input} type="file" className="visually-hidden" aria-label="Upload artefact file" accept=".log,.txt,.json,.ini,.cfg" onChange={e => { void loadFile(e.target.files?.[0]); e.target.value = ''; }} />
    <button className={`upload-box ${dragging ? 'dragging' : ''}`} onClick={() => input.current?.click()} onDragOver={e => { e.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={e => { e.preventDefault(); setDragging(false); void loadFile(e.dataTransfer.files[0]); }}><span className="upload-symbol"><Upload size={26} /></span><strong>Drop an artefact here, or <span>browse files</span></strong><p>.log, .txt, .json, .ini, .cfg <span>·</span> Up to 5 MB</p></button>
    <div className="sample-loaders"><span>TRY A SAMPLE</span>{Object.entries(samples).map(([name, value]) => <button key={name} className="button secondary small" onClick={() => { setText(value); setSource(`Sample ${name}`); }}>{name === 'Sync Log' ? <Terminal size={14} /> : name === 'Cache' ? <HardDrive size={14} /> : <FileClock size={14} />}Load {name}</button>)}</div>
    <div className="editor-label"><label htmlFor="artefact-content">Artefact content</label><span>{source}<span className="inline-dot">·</span>{text.length.toLocaleString()} characters</span></div>
    <div className="content-editor"><span className="editor-gutter">01</span><textarea id="artefact-content" value={text} maxLength={5 * 1024 * 1024} onChange={e => { setText(e.target.value); setSource('Pasted text'); }} placeholder={'Paste sync logs, cache records or client configuration here…\n\n[2026-12-28 09:14:22] service=Google Drive\naccount=alex.mercer@gmail.com action=upload\nfile=Q4_Financials.xlsx'} spellCheck={false} /></div>
    <div className="analyse-footer"><span><ShieldCheck size={14} />Processed entirely in your browser</span><button disabled={busy || !text.trim()} className="button primary" onClick={() => void run()}>{busy ? <LoaderCircle size={16} className="spin" /> : <FileSearch size={16} />}{busy ? 'Analysing…' : 'Analyse Artefact'}</button></div>
    </Panel>{hash && <Panel title="Evidence fingerprint" subtitle="SHA-256 of the last analysed input" className="hash-panel" action={<button className="button secondary small" onClick={() => void copy()}><Copy size={13} />Copy Hash</button>}><code>{hash}</code></Panel>}</div>
    <div className="analysis-side"><Panel title="What we look for"><div className="extraction-list">{[{ icon: Users, title: 'Account identifiers', text: 'Email addresses & cloud services' }, { icon: Monitor, title: 'Client configuration', text: 'Device names & sync folders' }, { icon: Activity, title: 'Recent activity', text: 'Uploads, downloads, deletes & syncs' }, { icon: Folder, title: 'File presence', text: 'Names, sizes & cached file indicators' }].map(({ icon: Icon, title, text }) => <div key={title}><span><Icon size={18} /></span><div><strong>{title}</strong><p>{text}</p></div></div>)}</div></Panel>
    <div className="info-card"><ShieldCheck size={21} /><h3>Evidence stays with you.</h3><p>No server. No sign-in. Your artefacts are analysed locally and are not saved after a page reload.</p></div>
    <Panel title="Current findings" subtitle={sample ? 'Demonstration evidence' : 'Your session evidence'}><div className="finding-summary"><div><span>Accounts</span><strong>{evidence.accounts.length}</strong></div><div><span>Activities</span><strong>{evidence.activities.length}</strong></div><div><span>File indicators</span><strong>{evidence.files.length}</strong></div></div><Link to="/" className="text-link finding-link">View investigation <ArrowRight size={14} /></Link></Panel></div></div>
  </>;
}
export function SearchToolbar({ query, onQuery, placeholder, filter, onFilter, options, count }: { query: string; onQuery: (s: string) => void; placeholder: string; filter: string; onFilter: (s: string) => void; options: string[]; count: number }) {
  return <div className="search-toolbar"><div className="search-field"><Search size={16} /><input aria-label={placeholder} placeholder={placeholder} value={query} onChange={e => onQuery(e.target.value)} />{query && <button className="icon-button" aria-label="Clear search" onClick={() => onQuery('')}><X size={14} /></button>}</div><Select value={filter} onValueChange={onFilter}><SelectTrigger className="filter-select" aria-label="Filter results"><SelectValue /></SelectTrigger><SelectContent>{options.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent></Select><span className="result-count">{count} records</span></div>;
}
export function AccountsPage({ query, onQuery, filter, onFilter }: FilterProps) {
  const { evidence } = useTrace(); const rows = evidence.accounts.filter(a => `${a.email} ${a.device} ${a.folder}`.toLowerCase().includes(query.toLowerCase()) && (filter === 'All services' || a.service === filter));
  return <><PageHeading title="Cloud accounts" description="Account identities and client configurations recovered from your evidence." /><StatCards /><Panel title="Identified accounts" subtitle="Every identity, connected to its cloud client"><SearchToolbar query={query} onQuery={onQuery} placeholder="Search accounts or devices…" filter={filter} onFilter={onFilter} options={['All services', 'Google Drive', 'OneDrive', 'Dropbox', 'Unknown']} count={rows.length} />{rows.length ? <div className="table-scroll"><table><thead><tr><th>ACCOUNT IDENTIFIER</th><th>CLOUD SERVICE</th><th>DEVICE</th><th>LAST SYNC</th><th>SYNC FOLDER</th></tr></thead><tbody>{rows.map(a => <tr key={`${a.email}-${a.service}`}><td><strong>{a.email}</strong></td><td><Service name={a.service} /></td><td><span className="file-cell"><Monitor size={14} />{a.device}</span></td><td className="mono">{a.lastSync}</td><td className="mono muted-text">{a.folder}</td></tr>)}</tbody></table></div> : <Empty title="No matching accounts" />}</Panel><div className="bottom-note"><ShieldCheck size={14} />Account identifiers are content-based indicators, not verified cloud account ownership.</div></>;
}
export type FilterProps = { query: string; onQuery: (s: string) => void; filter: string; onFilter: (s: string) => void };
export function TimelinePage({ query, onQuery, filter, onFilter }: FilterProps) {
  const { evidence } = useTrace(); const count = evidence.activities.filter(a => `${a.time} ${a.action} ${a.file} ${a.service}`.toLowerCase().includes(query.toLowerCase()) && (filter === 'All actions' || a.action === filter)).length;
  return <><PageHeading title="Activity timeline" description="Reconstruct file operations, one digital trace at a time." /><StatCards /><Panel title="Extracted activity" subtitle="Most recent first · timestamps preserved from source artefacts"><SearchToolbar query={query} onQuery={onQuery} placeholder="Search files, services or timestamps…" filter={filter} onFilter={onFilter} options={['All actions', 'Upload', 'Download', 'Delete', 'Rename', 'Sync']} count={count} /><ActivityTable query={query} filter={filter} /></Panel><div className="bottom-note"><FileClock size={14} />Source locations are provided for review. JSON locations refer to flattened records.</div></>;
}
export function FilesPage({ query, onQuery, filter, onFilter }: FilterProps) {
  const { evidence } = useTrace(); const rows = evidence.files.filter(f => `${f.name} ${f.service}`.toLowerCase().includes(query.toLowerCase()) && (filter === 'All statuses' || f.status === filter));
  return <><PageHeading title="Cached files" description="Explore file presence and deletion indicators left behind by cloud clients." /><StatCards /><Panel title="File inventory" subtitle="The latest recorded status for each file and service"><SearchToolbar query={query} onQuery={onQuery} placeholder="Search file names or services…" filter={filter} onFilter={onFilter} options={['All statuses', 'Cached', 'Deleted']} count={rows.length} />{rows.length ? <div className="table-scroll"><table><thead><tr><th>FILE NAME</th><th>STATUS</th><th>SIZE</th><th>LAST SEEN</th><th>CLOUD SERVICE</th></tr></thead><tbody>{rows.map(f => <tr key={`${f.name}-${f.service}`}><td><span className="file-cell"><FileText size={16} />{f.name}</span></td><td><Badge value={f.status} /></td><td className="mono muted-text">{f.size}</td><td className="mono">{f.lastSeen}</td><td><Service name={f.service} /></td></tr>)}</tbody></table></div> : <Empty title="No matching files" />}</Panel><div className="bottom-note"><ShieldCheck size={14} />“Cached” includes presence inferred from sync or transfer logs. “Deleted” indicates a recorded deletion, not physical recovery.</div></>;
}
async function downloadReport(report: string) {
  const file = new File([report], 'CloudTrace-CT001-report.txt', { type: 'text/plain;charset=utf-8' });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], title: 'CloudTrace report' }); return; } catch (e) { if ((e as DOMException).name === 'AbortError') return; } }
  const url = URL.createObjectURL(file); const a = document.createElement('a'); a.href = url; a.download = file.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
export function ReportPage() {
  const { evidence, report, generate, sample, setNotice } = useTrace();
  return <><PageHeading title="Structured report" description="Turn the digital footprint into a clear, reviewable record."><button className="button secondary" onClick={generate}><FileText size={16} />Generate Report</button><button className="button primary" disabled={!report} onClick={() => void downloadReport(report).catch(() => setNotice('Report could not download. Copy the report text below to save it manually.'))}><ArrowDownToLine size={16} />Download Report</button></PageHeading>
    <div className="report-info"><ShieldCheck size={16} /><span>{sample ? 'This report uses fictional demonstration evidence.' : 'This report contains only the evidence analysed in this session.'} Downloads as a structured text document.</span></div>
    {report ? <Panel title="Investigation report" subtitle="CASE CT–001 · Ready for export" action={<span className="status-badge badge-sync"><Check size={12} />Generated</span>}><pre className="report-preview">{report}</pre></Panel> : <Panel title="Report workspace"><div className="report-empty"><span className="report-empty-icon"><FileText size={34} /></span><h2>Every trace, brought together.</h2><p>Generate a structured report with all {evidence.accounts.length} accounts, {evidence.activities.length} activities and {evidence.files.length} file indicators in your workspace.</p><button className="button primary" onClick={generate}><Sparkles size={16} />Generate Report</button><span>Includes source references, interpretation notes & team credits</span></div></Panel>}
  </>;
}
export function TeamPage() {
  return <><PageHeading title="The team behind the traces" description="Three perspectives. One mission: make cloud evidence clear." eyebrow="TEAM GREENLYTE" /><div className="team-banner"><div className="team-mark">G<span /></div><div><div className="eyebrow">FORENSICS & CLOUD</div><h2>Team Greenlyte</h2><p>Building a more structured way to examine the digital footprint.</p></div><span className="case-tag">PS–19</span></div><div className="team-grid">{team.map((t, i) => <section className="team-card" key={t.name}><span className={`team-avatar account-color-${i}`}>{t.initials}</span><span className="mini-label">{i === 0 ? 'DEVELOPMENT' : i === 1 ? 'VALIDATION' : 'QUALITY ASSURANCE'}</span><h2>{t.name}</h2><p>{t.role}</p><div><ShieldCheck size={14} />Team Greenlyte</div></section>)}</div><Panel title="About CloudTrace" subtitle="Cloud Storage Artefact Identification Prototype"><div className="about-copy"><p>Cloud storage clients leave local traces: sync logs, cached file records and configuration. CloudTrace reads inside these artefacts to identify accounts, recent operations and file presence, then organises the findings into a structured report.</p><div className="about-features"><span><FileSearch size={18} />Content-first analysis</span><span><ShieldCheck size={18} />Browser-only processing</span><span><FileText size={18} />Reviewable findings</span></div><p className="muted-text">PS–19 · Forensics and Cloud. This prototype identifies indicators in supplied artefacts; it does not connect to cloud accounts or recover remote files.</p></div></Panel></>;
}

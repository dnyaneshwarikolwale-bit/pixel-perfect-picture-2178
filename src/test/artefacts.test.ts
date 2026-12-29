import { describe, expect, it } from 'vitest';
import { parseArtefacts, sampleEvidence, mergeEvidence, makeReport } from '@/lib/artefacts';
describe('content-based artefact analysis', () => {
  it('extracts all three sample accounts and requested activity indicators', () => {
    const e = sampleEvidence();
    expect(e.accounts.map(a => a.email)).toEqual(expect.arrayContaining(['alex.mercer@gmail.com', 'a.mercer@corp.local', 'alex.mercer@proton.me']));
    expect(e.activities).toEqual(expect.arrayContaining([expect.objectContaining({ file: 'Q4_Financials.xlsx', action: 'Upload' }), expect.objectContaining({ file: 'Client_DB_Dump.sql', action: 'Download' })]));
    expect(e.files).toContainEqual(expect.objectContaining({ name: 'Deleted_Notes.txt', status: 'Deleted' }));
    expect(e.accounts[0]?.device).toBe('DESKTOP-7K2');
  });
  it('inherits JSON account context into nested cached file records', () => {
    const e = parseArtefacts('{"service":"Dropbox","email":"x@example.com","files":[{"name":"hello world.pdf","status":"cached","size":"4 MB"}]}');
    expect(e.files[0]).toMatchObject({ name: 'hello world.pdf', service: 'Dropbox', size: '4 MB' });
  });
  it('extracts INI config folder and last sync without creating activity', () => {
    const e = parseArtefacts('[OneDrive]\nemail=x@example.com\ndevice=LAPTOP-1\nsync_folder=C:\\Cloud\nlast_sync=2026-12-28 10:00:00');
    expect(e.accounts[0]).toMatchObject({ service: 'OneDrive', device: 'LAPTOP-1', folder: 'C:\\Cloud', lastSync: '2026-12-28 10:00:00' });
    expect(e.activities).toHaveLength(0);
  });
  it('handles unrecognised and malformed input safely', () => {
    expect(parseArtefacts('no artefacts here').accounts).toHaveLength(0);
    expect(parseArtefacts('{broken', 'bad.json').warnings).toHaveLength(1);
  });
  it('deduplicates analysis and keeps latest deletion indicator', () => {
    const a = parseArtefacts('2026-01-01 10:00:00 Dropbox upload file=a.txt');
    const b = parseArtefacts('2026-01-02 10:00:00 Dropbox delete file=a.txt');
    const e = mergeEvidence(a, a, b);
    expect(e.activities).toHaveLength(2);
    expect(e.files[0]?.status).toBe('Deleted');
  });
  it('reports accounts, activity, files and full team credit', () => {
    const report = makeReport(sampleEvidence(), 'abc', true);
    for (const text of ['alex.mercer@gmail.com', 'Q4_Financials.xlsx', 'Project_Phoenix.pdf', 'TEAM GREENLYTE', 'Dnyaneshwari Kolwale', 'Pranita', 'Shravani']) expect(report).toContain(text);
  });
});

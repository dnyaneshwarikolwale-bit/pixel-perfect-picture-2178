import { z } from 'zod';
import type { Evidence } from './artefacts';
export type Investigation = { id: string; caseNumber: number; name: string; description: string; status: string; sample: boolean; createdAt: string; updatedAt: string };
export type Workspace = { investigations: Investigation[]; investigation: Investigation; evidence: Evidence; hash: string; report: string; samples: Record<string, string> };
export const caseLabel = (value: number) => `CT–${String(value).padStart(3, '0')}`;
const text = z.string().max(2000);
export const evidenceSchema = z.object({
  accounts: z.array(z.object({ email: text.min(1), service: text.min(1), device: text, folder: text, lastSync: text })).max(5000),
  activities: z.array(z.object({ time: text, action: z.enum(['Upload','Download','Delete','Rename','Sync']), file: text.min(1), service: text, source: text, line: z.number().int().positive() })).max(5000),
  files: z.array(z.object({ name: text.min(1), status: z.enum(['Cached','Deleted']), size: text, lastSeen: text, service: text })).max(5000),
  sources: z.array(text).max(5000), warnings: z.array(text).max(5000),
});
export const saveEvidenceSchema = z.object({ id: z.string().uuid(), evidence: evidenceSchema, hash: z.string().regex(/^[a-f0-9]{64}$/) });
export function canAccessInvestigation(row: { is_sample: boolean; workspace_key_hash: string | null }, key: string, write = false) {
  return /^[a-f0-9]{64}$/.test(key) && (!write && row.is_sample || !row.is_sample && row.workspace_key_hash === key);
}

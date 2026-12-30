import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { saveEvidenceSchema } from './investigations';
const idSchema = z.object({ id:z.string().uuid() });
export const getWorkspace = createServerFn({method:'GET'}).handler(async () => {
  const api = await import('./investigations.server');
  return api.readWorkspace(await api.workspaceKey(true));
});
export const newInvestigation = createServerFn({method:'POST'}).handler(async () => {
  const api = await import('./investigations.server');
  return api.createInvestigation(await api.workspaceKey());
});
export const switchInvestigation = createServerFn({method:'POST'}).inputValidator(idSchema).handler(async ({data}) => {
  const api = await import('./investigations.server'); const key=await api.workspaceKey();
  await api.ownedInvestigation(data.id,key); api.selectInvestigation(data.id);
  return api.readWorkspace(key,data.id);
});
export const saveAnalysis = createServerFn({method:'POST'}).inputValidator(saveEvidenceSchema).handler(async ({data}) => {
  const api = await import('./investigations.server');
  return api.saveEvidence(await api.workspaceKey(),data.id,data.evidence,data.hash);
});
export const clearInvestigation = createServerFn({method:'POST'}).inputValidator(idSchema).handler(async ({data}) => {
  const api = await import('./investigations.server');
  return api.clearEvidence(await api.workspaceKey(),data.id);
});
export const saveReport = createServerFn({method:'POST'}).inputValidator(idSchema).handler(async ({data}) => {
  const api = await import('./investigations.server');
  return api.generateReport(await api.workspaceKey(),data.id);
});

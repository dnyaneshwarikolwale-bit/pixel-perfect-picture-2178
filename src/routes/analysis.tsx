import { createFileRoute } from '@tanstack/react-router';
import { AnalysisPage } from '@/components/cloudtrace';
export const Route = createFileRoute('/analysis')({
  head: () => ({ meta: [{ title: 'CloudTrace · Artefact Analysis' }, { name: 'description', content: 'CloudTrace Artefact Analysis: browser-based cloud storage artefact identification.' }, { property: 'og:title', content: 'CloudTrace · Artefact Analysis' }, { property: 'og:description', content: 'A private forensic workspace for cloud storage artefacts.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }),
  component: AnalysisPage,
});

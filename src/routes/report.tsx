import { createFileRoute } from '@tanstack/react-router';
import { ReportPage } from '@/components/cloudtrace';
export const Route = createFileRoute('/report')({
  head: () => ({ meta: [{ title: 'CloudTrace · Structured Report' }, { name: 'description', content: 'CloudTrace Structured Report: browser-based cloud storage artefact identification.' }, { property: 'og:title', content: 'CloudTrace · Structured Report' }, { property: 'og:description', content: 'A private forensic workspace for cloud storage artefacts.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }),
  component: ReportPage,
});

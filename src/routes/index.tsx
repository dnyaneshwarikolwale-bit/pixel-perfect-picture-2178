import { createFileRoute } from '@tanstack/react-router';
import { DashboardPage } from '@/components/cloudtrace';
export const Route = createFileRoute('/')({
  head: () => ({ meta: [{ title: 'CloudTrace · Investigation Overview' }, { name: 'description', content: 'Identify cloud accounts, activity and cached file indicators from local artefact content.' }, { property: 'og:title', content: 'CloudTrace · Investigation Overview' }, { property: 'og:description', content: 'A private, browser-based forensic workspace for cloud storage artefacts.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }),
  component: DashboardPage,
});

import { createFileRoute } from '@tanstack/react-router';
import { TeamPage } from '@/components/cloudtrace';
export const Route = createFileRoute('/team')({
  head: () => ({ meta: [{ title: 'CloudTrace · Team Greenlyte' }, { name: 'description', content: 'CloudTrace Team Greenlyte: browser-based cloud storage artefact identification.' }, { property: 'og:title', content: 'CloudTrace · Team Greenlyte' }, { property: 'og:description', content: 'A private forensic workspace for cloud storage artefacts.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }),
  component: TeamPage,
});

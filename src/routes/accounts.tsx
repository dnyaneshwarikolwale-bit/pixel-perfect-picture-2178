import { createFileRoute } from '@tanstack/react-router';
import { AccountsPage } from '@/components/cloudtrace';
export const Route = createFileRoute('/accounts')({
  validateSearch: (search: Record<string, unknown>): { q?: string; filter?: string } => ({ ...(typeof search['q'] === 'string' && search['q'] ? { q: search['q'] } : {}), ...(typeof search['filter'] === 'string' && search['filter'] ? { filter: search['filter'] } : {}) }),
  head: () => ({ meta: [{ title: 'CloudTrace · Cloud Accounts' }, { name: 'description', content: 'Explore cloud accounts extracted from local cloud client artefacts.' }, { property: 'og:title', content: 'CloudTrace · Cloud Accounts' }, { property: 'og:description', content: 'Review content-based forensic indicators in CloudTrace.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }),
  component: Page,
});
function Page() {
  const search = Route.useSearch(); const navigate = Route.useNavigate();
  return <AccountsPage query={search.q ?? ''} filter={search.filter ?? 'All services'} onQuery={q => void navigate({ to: '.', search: previous => ({ ...(previous.filter ? { filter: previous.filter } : {}), ...(q ? { q } : {}) }), replace: true })} onFilter={filter => void navigate({ to: '.', search: previous => ({ ...previous, filter }), replace: true })} />;
}

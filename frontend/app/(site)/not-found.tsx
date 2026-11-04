import { NotFoundContent } from '@/components/layout/not-found-content';

/** notFound() on public pages, e.g. a deleted pet. The layout adds the header and footer. */
export default function SiteNotFound() {
  return <NotFoundContent />;
}

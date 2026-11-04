import type { ReactNode } from 'react';
import { SiteHeader } from '@/components/layout/site-header';

/** Public pages: the site header above the page. */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      {children}
    </>
  );
}

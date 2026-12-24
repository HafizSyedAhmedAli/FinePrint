'use client';

import { RequireAuth } from '@/entities/session';
import { Backdrop, SignedInHeader, SiteHeader, SlimFooter } from '@/widgets/site-chrome';
import { Report } from './report';

export function ReportPage({ id }: { id: string }) {
  return (
    <RequireAuth>
      <div className="fp-page fp-report flex flex-col">
        <Backdrop />
        <SiteHeader variant="app" trailing={<SignedInHeader />} />
        <Report id={id} />
        <SlimFooter />
      </div>
    </RequireAuth>
  );
}

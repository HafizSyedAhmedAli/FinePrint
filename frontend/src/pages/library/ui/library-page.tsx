'use client';

import { RequireAuth } from '@/entities/session';
import { Backdrop, SignedInHeader, SiteHeader, SlimFooter } from '@/widgets/site-chrome';
import { LibrarySidebar } from './library-sidebar';
import { Library } from './library';

export function LibraryPage() {
  return (
    <RequireAuth>
      <div className="fp-page flex flex-col">
        <Backdrop />
        <SiteHeader variant="app" trailing={<SignedInHeader />} />
        <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-5 py-10 lg:flex-row">
          <LibrarySidebar />
          <div className="min-w-0 flex-1">
            <Library />
          </div>
        </main>
        <SlimFooter />
      </div>
    </RequireAuth>
  );
}

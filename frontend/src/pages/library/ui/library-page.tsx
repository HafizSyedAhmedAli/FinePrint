'use client';

import Link from 'next/link';
import { RequireAuth } from '@/entities/session';
import { routes } from '@/shared/config';
import { Library } from './library';

export function LibraryPage() {
  return (
    <RequireAuth>
      <main className="mx-auto flex min-h-screen max-w-2xl flex-col gap-6 p-8">
        <Link href={routes.analyze} className="underline">
          Analyze a document
        </Link>
        <h1 className="text-3xl font-bold">Your library</h1>
        <Library />
      </main>
    </RequireAuth>
  );
}

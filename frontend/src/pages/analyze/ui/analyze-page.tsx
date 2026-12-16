import { RequireAuth } from '@/entities/session';
import { SignedInHeader } from './signed-in-header';

export function AnalyzePage() {
  return (
    <RequireAuth>
      <main className="mx-auto flex min-h-screen max-w-2xl flex-col gap-6 p-8">
        <SignedInHeader />
        <h1 className="text-3xl font-bold">Analyze a document</h1>
        <p>Document upload arrives in the next phase.</p>
      </main>
    </RequireAuth>
  );
}

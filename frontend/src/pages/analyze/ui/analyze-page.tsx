'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { AnalysisResult } from '@/entities/analysis';
import { RequireAuth } from '@/entities/session';
import { AnalyzeForm } from '@/features/analyze-document';
import { SaveAnalysis } from '@/features/save-analysis';
import { routes } from '@/shared/config';
import { AnalysisResultView } from './analysis-result';
import { SignedInHeader } from './signed-in-header';

export function AnalyzePage() {
  const [result, setResult] = useState<AnalysisResult | null>(null);

  return (
    <RequireAuth>
      <main className="mx-auto flex min-h-screen max-w-2xl flex-col gap-6 p-8">
        <SignedInHeader />
        <h1 className="text-3xl font-bold">Analyze a document</h1>
        <Link href={routes.library} className="underline">
          Your library
        </Link>
        <AnalyzeForm onResult={setResult} />
        {result && <SaveAnalysis key={result.text} result={result} />}
        {result && <AnalysisResultView result={result} />}
      </main>
    </RequireAuth>
  );
}

'use client';

import { useState } from 'react';
import type { AnalysisResult } from '@/entities/analysis';
import { RequireAuth } from '@/entities/session';
import { AnalyzeForm } from '@/features/analyze-document';
import { AnalysisResultView } from './analysis-result';
import { SignedInHeader } from './signed-in-header';

export function AnalyzePage() {
  const [result, setResult] = useState<AnalysisResult | null>(null);

  return (
    <RequireAuth>
      <main className="mx-auto flex min-h-screen max-w-2xl flex-col gap-6 p-8">
        <SignedInHeader />
        <h1 className="text-3xl font-bold">Analyze a document</h1>
        <AnalyzeForm onResult={setResult} />
        {result && <AnalysisResultView result={result} />}
      </main>
    </RequireAuth>
  );
}

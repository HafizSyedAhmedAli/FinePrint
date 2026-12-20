'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import type { AnalysisResult } from '@/entities/analysis';
import { RequireAuth } from '@/entities/session';
import { AnalyzeForm, type SourceInfo } from '@/features/analyze-document';
import { SaveAnalysis } from '@/features/save-analysis';
import { routes } from '@/shared/config';
import { Bolt, Clipboard, ShieldCheck, Translate } from '@/shared/ui';
import { Backdrop, SiteHeader, SlimFooter } from '@/widgets/site-chrome';
import { AnalysisResultView } from './analysis-result';
import { PrivacyStrip, AnalyzeAnotherBanner } from './page-sections';
import type { ResultSource } from './result-sections';
import { AnalyzeIllustration } from './analyze-illustration';
import { SignedInHeader } from './signed-in-header';

const POINTS = [
  { icon: ShieldCheck, title: 'Your Privacy First', text: 'Documents are not stored by default.' },
  {
    icon: Bolt,
    title: 'Clear Results',
    text: 'Highlighted clauses and a 1–10 score on this page.',
  },
  { icon: Translate, title: 'English & Urdu', text: 'Understand in your language.' },
];

export function AnalyzePage() {
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [source, setSource] = useState<ResultSource | undefined>();
  const [formKey, setFormKey] = useState(0);
  const resultRef = useRef<HTMLDivElement>(null);

  function show(next: AnalysisResult, info: SourceInfo) {
    setResult(next);
    setSource({ ...info, analyzedAt: new Date() });
    // Wait for the result to render, then bring it into view.
    requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: 'smooth' }));
  }

  function startOver() {
    setResult(null);
    setSource(undefined);
    setFormKey((k) => k + 1); // a fresh form, with the old file and text cleared
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <RequireAuth>
      <div className="fp-page flex flex-col">
        <Backdrop />
        <SiteHeader variant="app" trailing={<SignedInHeader />} />
        <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-10">
          <header className="fp-rise text-center">
            <p className="inline-flex items-center gap-2 rounded-full bg-[#34f5b4]/10 px-5 py-2 text-sm font-medium text-[#34f5b4] shadow-[0_0_30px_-8px_rgb(52_245_180/0.6)] ring-1 ring-[#34f5b4]/45">
              <Bolt className="size-5" /> Analyze Your Contract
            </p>
            <h1 className="mt-4 text-5xl font-extrabold tracking-tight sm:text-6xl">
              Analyze a <span className="fp-grad-text">Document</span>
            </h1>
            <p className="mx-auto mt-4 max-w-3xl text-lg text-white/85">
              Upload a PDF or paste your contract text to find risky clauses and understand them in
              plain English and Urdu.
            </p>
          </header>

          <section
            aria-label="Add a contract"
            className="fp-glass fp-glow fp-rise mt-9 grid gap-8 rounded-3xl p-6 sm:p-8 lg:grid-cols-[minmax(0,0.85fr)_1px_minmax(0,1.5fr)]"
            style={{ animationDelay: '0.1s' }}
          >
            <div>
              <AnalyzeIllustration className="mx-auto hidden w-full max-w-sm lg:block" />
              <ul className="mt-4 space-y-3">
                {POINTS.map(({ icon: I, title, text }) => (
                  <li key={title} className="flex items-center gap-4">
                    <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-[#34f5b4]/10 ring-1 ring-[#34f5b4]/30">
                      <I className="size-7 text-[#34f5b4]" />
                    </span>
                    <p className="text-sm text-white/70">
                      <span className="block text-lg font-semibold text-white">{title}</span>
                      {text}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
            <div aria-hidden="true" className="hidden bg-white/15 lg:block" />
            <AnalyzeForm key={formKey} onResult={show} />
          </section>

          <p className="mt-6 text-center">
            <Link
              href={routes.library}
              className="inline-flex items-center gap-2 text-white/80 hover:text-[#34f5b4]"
            >
              <Clipboard className="size-5" /> Your library
            </Link>
          </p>

          {result && (
            <div ref={resultRef} className="fp-rise mt-8 flex scroll-mt-24 flex-col gap-6">
              <div className="fp-glass fp-results rounded-3xl p-6 sm:p-8">
                <SaveAnalysis key={result.text} result={result} />
              </div>
              <AnalysisResultView result={result} source={source} />
            </div>
          )}

          <PrivacyStrip />
          {result && <AnalyzeAnotherBanner onClick={startOver} />}
        </main>
        <SlimFooter />
      </div>
    </RequireAuth>
  );
}

'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  deleteSaved,
  getSaved,
  isStandIn,
  messages,
  type Language,
  type SavedDetail,
} from '@/entities/analysis';
import { LanguageToggle } from '@/features/toggle-language';
import { routes } from '@/shared/config';
import { Clipboard, LoadingScreen } from '@/shared/ui';
import { Checklist } from '@/widgets/analysis-summary';
import { ArrowLeftIcon, DownloadIcon, TrashIcon } from './report-icons';
import {
  AnalyzeAnotherBanner,
  ClauseHighlights,
  KeyFindingsGrid,
  PlainLanguage,
  ReportSummary,
} from './report-sections';
import { ReportSidebar } from './report-sidebar';

const MAIN = 'mx-auto w-full max-w-7xl flex-1 px-5 py-8';
const ACTION = 'fp-btn border border-[#34f5b4]/60 px-5 py-2.5 text-sm text-[#34f5b4]';

/**
 * The saved analysis as a full page. "Download Report" opens the browser's Print dialog, where
 * "Save as PDF" shapes Urdu text correctly; the print styles turn the page into a plain sheet.
 */
export function Report({ id }: { id: string }) {
  const router = useRouter();
  const [detail, setDetail] = useState<SavedDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>('en');
  const t = messages[language];

  useEffect(() => {
    let cancelled = false;
    getSaved(id)
      .then((next) => {
        if (!cancelled) setDetail(next);
      })
      .catch((e) => {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Something went wrong.');
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  async function remove(title: string) {
    if (!window.confirm(`Delete "${title}"?`)) return;
    try {
      await deleteSaved(id);
      router.push(routes.library);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.');
    }
  }

  const back = (
    <Link
      href={routes.library}
      className="inline-flex items-center gap-2 text-sm text-white/80 hover:text-[#34f5b4] print:hidden"
    >
      <ArrowLeftIcon className="size-4" /> Back to Library
    </Link>
  );

  if (!detail) {
    return (
      <main className={`${MAIN} flex flex-col items-start gap-4`}>
        {back}
        {error ? (
          <p role="alert" className="text-red-300">
            {error}
          </p>
        ) : (
          <LoadingScreen variant="inline" message="Preparing your report…" />
        )}
      </main>
    );
  }

  const { summary, findings, explanations } = detail;

  return (
    <main className={MAIN}>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[15rem_minmax(0,1fr)] print:block">
        <ReportSidebar />

        <div className="flex min-w-0 flex-col gap-6">
          {back}

          <header className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-[#34f5b4]/15 text-[#34f5b4] ring-1 ring-[#34f5b4]/40 print:hidden">
                <Clipboard className="size-8" />
              </span>
              <div>
                <h1 className="text-4xl font-extrabold tracking-tight">
                  Document <span className="fp-grad-text">Details</span>
                </h1>
                <p className="text-white/80">Full analysis results for your saved document.</p>
              </div>
            </div>
            <div className="fp-results flex flex-wrap items-center gap-3 print:hidden">
              <LanguageToggle language={language} onChange={setLanguage} />
              <button
                type="button"
                onClick={() => window.print()}
                title="Opens the Print dialog. Choose Save as PDF there."
                className={`${ACTION} hover:bg-[#34f5b4]/10`}
              >
                <DownloadIcon className="size-5" /> Download Report
              </button>
              <button
                type="button"
                onClick={() => remove(summary.title)}
                className={`${ACTION} border-white/30 text-white hover:border-red-400 hover:text-red-300`}
              >
                <TrashIcon className="size-5" /> Delete
              </button>
            </div>
          </header>

          {error && (
            <p role="alert" className="text-red-300">
              {error}
            </p>
          )}

          <article
            aria-label="Analysis"
            lang={language}
            dir={language === 'ur' ? 'rtl' : 'ltr'}
            className="fp-results flex flex-col gap-6"
          >
            <ReportSummary summary={summary} language={language} />

            {(isStandIn(summary.classifierVersion) || explanations.some((e) => !e.reviewed)) && (
              <div className="flex flex-col gap-1 text-sm text-white/80">
                {isStandIn(summary.classifierVersion) && (
                  <p>
                    {t.standIn} <bdi>({summary.classifierVersion})</bdi>
                  </p>
                )}
                {explanations.some((e) => !e.reviewed) && <p>{t.unreviewed}</p>}
              </div>
            )}

            <KeyFindingsGrid findings={findings} explanations={explanations} language={language} />
            <ClauseHighlights findings={findings} language={language} />

            <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] print:block">
              <PlainLanguage findings={findings} explanations={explanations} language={language} />
              <section className="fp-glass h-fit rounded-3xl p-5 sm:p-6 print:border print:border-neutral-400 [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:font-bold">
                <Checklist findings={findings} language={language} />
              </section>
            </div>

            <p className="text-center text-sm font-medium text-white/80">{t.disclaimer}</p>
          </article>

          <AnalyzeAnotherBanner />
        </div>
      </div>
    </main>
  );
}

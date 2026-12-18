'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  getSaved,
  isStandIn,
  messages,
  type Language,
  type SavedDetail,
} from '@/entities/analysis';
import { LanguageToggle } from '@/features/toggle-language';
import { routes } from '@/shared/config';
import { Button } from '@/shared/ui';
import { CategoryCards, Checklist, ScoreGauge } from '@/widgets/analysis-summary';

/** A clean page for the browser's Print dialog, where "Save as PDF" shapes Urdu text correctly. */
export function Report({ id }: { id: string }) {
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

  if (error) {
    return (
      <p role="alert" className="p-8 text-center text-red-600">
        {error}
      </p>
    );
  }
  if (!detail) {
    return (
      <p role="status" className="p-8 text-center">
        Loading…
      </p>
    );
  }

  const { title, score, classifierVersion, rulesetVersion, createdAt } = detail.summary;

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-4 p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <Link href={routes.library} className="underline">
          Back to your library
        </Link>
        <div className="flex gap-2">
          <LanguageToggle language={language} onChange={setLanguage} />
          <Button type="button" onClick={() => window.print()}>
            Print or save as PDF
          </Button>
        </div>
      </div>

      <article
        lang={language}
        dir={language === 'ur' ? 'rtl' : 'ltr'}
        className="flex flex-col gap-4"
      >
        <h1 className="text-3xl font-bold">FinePrint</h1>
        <h2 className="text-xl font-bold" dir="auto">
          {title}
        </h2>
        <p className="text-sm">
          <bdi>
            {new Date(createdAt).toLocaleDateString()} · {classifierVersion} · {rulesetVersion}
          </bdi>
        </p>
        <ScoreGauge score={score} language={language} />
        {isStandIn(classifierVersion) && <p className="text-sm">{t.standIn}</p>}
        {detail.explanations.some((e) => !e.reviewed) && <p className="text-sm">{t.unreviewed}</p>}
        <CategoryCards result={detail} language={language} />
        <Checklist findings={detail.findings} language={language} />
        <p className="text-sm font-medium">{t.disclaimer}</p>
      </article>
    </main>
  );
}

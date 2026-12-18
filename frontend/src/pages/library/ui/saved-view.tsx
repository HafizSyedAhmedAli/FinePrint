'use client';

import Link from 'next/link';
import { useState } from 'react';
import { isStandIn, messages, type Language, type SavedDetail } from '@/entities/analysis';
import { LanguageToggle } from '@/features/toggle-language';
import { routes } from '@/shared/config';
import { CategoryCards, Checklist, ScoreGauge } from '@/widgets/analysis-summary';

export function SavedView({ detail }: { detail: SavedDetail }) {
  const [language, setLanguage] = useState<Language>('en');
  const t = messages[language];
  const { id, classifierVersion } = detail.summary;

  return (
    <section
      aria-label="Saved analysis"
      lang={language}
      dir={language === 'ur' ? 'rtl' : 'ltr'}
      className="flex flex-col gap-4"
    >
      <LanguageToggle language={language} onChange={setLanguage} />
      <h2 className="text-xl font-bold" dir="auto">
        {detail.summary.title}
      </h2>
      <div dir="ltr" lang="en" className="flex flex-wrap gap-4 text-sm">
        <a className="underline" href={`/api/v1/me/analyses/${id}/report.json`} download>
          Download JSON report
        </a>
        <Link className="underline" href={routes.libraryPrint(id)}>
          Print or save as PDF
        </Link>
      </div>
      <ScoreGauge score={detail.summary.score} language={language} />
      {isStandIn(classifierVersion) && (
        <p className="text-sm">
          {t.standIn} <bdi>({classifierVersion})</bdi>
        </p>
      )}
      {detail.explanations.some((e) => !e.reviewed) && <p className="text-sm">{t.unreviewed}</p>}
      <CategoryCards result={detail} language={language} />
      <Checklist findings={detail.findings} language={language} />
      <p className="text-sm font-medium">{t.disclaimer}</p>
    </section>
  );
}

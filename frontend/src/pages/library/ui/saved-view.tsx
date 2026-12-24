'use client';

import Link from 'next/link';
import { useState } from 'react';
import { isStandIn, messages, type Language, type SavedDetail } from '@/entities/analysis';
import { LanguageToggle } from '@/features/toggle-language';
import { routes } from '@/shared/config';
import { FilePdf } from '@/shared/ui';
import {
  ClauseCards,
  DetailsCard,
  KeyFindings,
  RiskGauge,
  ScoreGuide,
} from '@/widgets/analysis-result';
import { Checklist } from '@/widgets/analysis-summary';

const LINK = 'fp-btn fp-btn-ghost px-5 py-2 text-sm font-semibold text-[#34f5b4]';

/**
 * A saved analysis. The document text is not stored, so this shows what is: the score, the flagged
 * sentences and their explanations. File size and page count are not stored either.
 */
export function SavedView({ detail }: { detail: SavedDetail }) {
  const [language, setLanguage] = useState<Language>('en');
  const t = messages[language];
  const { id, title, score, sourceType, classifierVersion, rulesetVersion, createdAt } =
    detail.summary;

  const when = new Intl.DateTimeFormat(language === 'ur' ? 'ur-PK' : 'en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(createdAt));
  const rows: [string, string][] = [
    [t.source, sourceType === 'PDF' ? 'PDF' : t.pastedText],
    [t.savedOn, when],
    [t.checkedWith, `${classifierVersion} · ${rulesetVersion}`],
  ];

  return (
    <section
      aria-label="Saved analysis"
      lang={language}
      dir={language === 'ur' ? 'rtl' : 'ltr'}
      className="flex flex-col gap-6"
    >
      <div className="fp-glass fp-results flex flex-col gap-6 rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <FilePdf className="size-10 shrink-0 text-[#34f5b4]" />
            <div>
              <h2 dir="auto" className="text-2xl font-extrabold">
                {title}
              </h2>
              <p className="text-sm text-white/70">
                {t.savedOn}: {when}
              </p>
            </div>
          </div>
          <LanguageToggle language={language} onChange={setLanguage} />
        </div>

        {isStandIn(classifierVersion) && (
          <p className="text-sm text-white/80">
            {t.standIn} <bdi>({classifierVersion})</bdi>
          </p>
        )}
        {detail.explanations.some((e) => !e.reviewed) && (
          <p className="text-sm text-white/80">{t.unreviewed}</p>
        )}

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
          <RiskGauge score={score} language={language} />
          <KeyFindings result={detail} language={language} />
        </div>
      </div>

      <ClauseCards
        result={detail}
        language={language}
        action={
          <div dir="ltr" lang="en" className="flex flex-wrap gap-3">
            <a className={LINK} href={`/api/v1/me/analyses/${id}/report.json`} download>
              Download JSON report
            </a>
            <Link className={LINK} href={routes.libraryPrint(id)}>
              View Full Report →
            </Link>
          </div>
        }
      />

      <div className="fp-glass fp-results rounded-3xl p-6 sm:p-8">
        <Checklist findings={detail.findings} language={language} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <DetailsCard rows={rows} language={language} />
        <ScoreGuide score={score} language={language} />
      </div>

      <p className="text-center text-sm font-medium text-white/80">{t.disclaimer}</p>
    </section>
  );
}

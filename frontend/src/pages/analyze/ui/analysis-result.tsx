'use client';

import { useState } from 'react';
import {
  messages,
  splitByEvidence,
  type AnalysisResult,
  type Language,
  type Severity,
} from '@/entities/analysis';
import { formatSize, type SourceInfo } from '@/features/analyze-document';
import { LanguageToggle } from '@/features/toggle-language';
import { Checklist } from '@/widgets/analysis-summary';
import {
  ClauseCards,
  DetailsCard,
  KeyFindings,
  RiskGauge,
  ScoreGuide,
} from '@/widgets/analysis-result';

const MARK: Record<Severity, string> = {
  LOW: 'bg-yellow-200 text-black',
  MEDIUM: 'bg-orange-300 text-black',
  HIGH: 'bg-red-300 text-black',
};

export type ResultSource = SourceInfo & { analyzedAt: Date };

type Props = { result: AnalysisResult; source?: ResultSource };

/** Only what is known: the file's name and size come from the browser, the page count from the server. */
function detailRows(result: AnalysisResult, source: ResultSource | undefined, language: Language) {
  const t = messages[language];
  const when = source
    ? new Intl.DateTimeFormat(language === 'ur' ? 'ur-PK' : 'en-GB', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(source.analyzedAt)
    : '—';
  const rows: [string, string][] = [
    [t.fileName, source?.fileName ?? t.pastedText],
    [t.pages, result.pageCount ? String(result.pageCount) : '—'],
    [t.size, source?.fileSize != null ? formatSize(source.fileSize) : '—'],
    [t.analyzedOn, when],
  ];
  return rows;
}

export function AnalysisResultView({ result, source }: Props) {
  const [language, setLanguage] = useState<Language>('en');
  const t = messages[language];

  return (
    <section
      aria-label="Analysis result"
      lang={language}
      dir={language === 'ur' ? 'rtl' : 'ltr'}
      className="flex flex-col gap-6"
    >
      <div className="fp-glass fp-results flex flex-col gap-6 rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="inline-flex rounded-full bg-[#34f5b4]/10 px-4 py-1 text-sm font-medium text-[#34f5b4] ring-1 ring-[#34f5b4]/40">
              {t.resultBadge}
            </p>
            <h2 className="mt-3 text-3xl font-extrabold">{t.resultTitle}</h2>
            <p className="text-white/80">{t.resultIntro}</p>
          </div>
          <LanguageToggle language={language} onChange={setLanguage} />
        </div>

        {!result.classifier.trainedModel && (
          <p className="text-sm text-white/80">
            {t.standIn}{' '}
            <bdi>
              ({result.classifier.name} v{result.classifier.version})
            </bdi>
          </p>
        )}
        {(result.explanations ?? []).some((e) => !e.reviewed) && (
          <p className="text-sm text-white/80">{t.unreviewed}</p>
        )}

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
          <RiskGauge score={result.score} language={language} />
          <KeyFindings result={result} language={language} />
        </div>
      </div>

      <ClauseCards result={result} language={language} />

      <div className="fp-glass fp-results rounded-3xl p-6 sm:p-8">
        <Checklist findings={result.findings} language={language} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <DetailsCard rows={detailRows(result, source, language)} language={language} />
        <ScoreGuide score={result.score} language={language} />
      </div>

      <div className="fp-glass flex flex-col gap-3 rounded-3xl p-6 sm:p-8">
        <h2 className="text-xl font-bold">{t.documentText}</h2>
        <div
          lang="en"
          dir="ltr"
          className="rounded-2xl bg-black/30 p-4 whitespace-pre-wrap ring-1 ring-white/10"
        >
          {splitByEvidence(result.text, result.findings).map((s, i) =>
            s.severity ? (
              <mark key={i} className={MARK[s.severity]} title={`${s.severity} severity`}>
                {s.text}
              </mark>
            ) : (
              <span key={i}>{s.text}</span>
            ),
          )}
        </div>
      </div>

      <p className="text-center text-sm font-medium text-white/80">{t.disclaimer}</p>
    </section>
  );
}

export { AnalyzeAnotherBanner } from './ui/analyze-another-banner';
export { ClauseCards, DetailsCard, KeyFindings, RiskGauge, ScoreGuide } from './ui/result-sections';
export { CategoryIcon } from './ui/category-icons';

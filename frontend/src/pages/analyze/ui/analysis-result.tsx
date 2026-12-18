'use client';

import { useState } from 'react';
import {
  messages,
  splitByEvidence,
  type AnalysisResult,
  type Language,
  type Severity,
} from '@/entities/analysis';
import { LanguageToggle } from '@/features/toggle-language';
import { CategoryCards, Checklist, ScoreGauge } from '@/widgets/analysis-summary';

const MARK: Record<Severity, string> = {
  LOW: 'bg-yellow-200 text-black',
  MEDIUM: 'bg-orange-300 text-black',
  HIGH: 'bg-red-300 text-black',
};

export function AnalysisResultView({ result }: { result: AnalysisResult }) {
  const [language, setLanguage] = useState<Language>('en');
  const t = messages[language];

  return (
    <section
      aria-label="Analysis result"
      lang={language}
      dir={language === 'ur' ? 'rtl' : 'ltr'}
      className="flex flex-col gap-4"
    >
      <LanguageToggle language={language} onChange={setLanguage} />
      <ScoreGauge score={result.score} language={language} />

      {!result.classifier.trainedModel && (
        <p className="text-sm">
          {t.standIn}{' '}
          <bdi>
            ({result.classifier.name} v{result.classifier.version})
          </bdi>
        </p>
      )}
      {(result.explanations ?? []).some((e) => !e.reviewed) && (
        <p className="text-sm">{t.unreviewed}</p>
      )}
      {result.findings.length === 0 && <p>{t.nothingFound}</p>}

      <CategoryCards result={result} language={language} />
      <Checklist findings={result.findings} language={language} />

      <h2 className="font-semibold">{t.documentText}</h2>
      <div
        lang="en"
        dir="ltr"
        className="rounded border border-neutral-400 p-3 whitespace-pre-wrap"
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

      <p className="text-sm font-medium">{t.disclaimer}</p>
    </section>
  );
}

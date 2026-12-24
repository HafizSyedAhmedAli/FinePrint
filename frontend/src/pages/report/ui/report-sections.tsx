'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  getScoreLabel,
  messages,
  worstSeverity,
  type Category,
  type Explanation,
  type Finding,
  type Language,
  type SavedSummary,
  type ScoreLabel,
  type Severity,
} from '@/entities/analysis';
import { routes } from '@/shared/config';
import { Bolt, CheckCircle, Clipboard, FilePdf, ShieldCheck } from '@/shared/ui';
import { CategoryIcon } from '@/widgets/analysis-result';

const RANK: Record<Severity, number> = { HIGH: 3, MEDIUM: 2, LOW: 1 };
const rank = (severity: Severity | null) => (severity ? RANK[severity] : 0);

const PILL: Record<Severity, string> = {
  HIGH: 'bg-red-500 text-white',
  MEDIUM: 'bg-orange-400 text-black',
  LOW: 'bg-emerald-500 text-black',
};
const BAR: Record<Severity, string> = {
  HIGH: 'border-red-500',
  MEDIUM: 'border-orange-400',
  LOW: 'border-emerald-500',
};
const TONE: Record<ScoreLabel, { stroke: string; text: string }> = {
  'Low risk': { stroke: '#22c55e', text: 'text-emerald-300' },
  'Medium risk': { stroke: '#f59e0b', text: 'text-amber-300' },
  'High risk': { stroke: '#ef4444', text: 'text-red-300' },
};

const PANEL = 'fp-glass rounded-3xl p-5 sm:p-6 print:border print:border-neutral-400';
const ROW =
  'rounded-2xl bg-white/[0.04] ring-1 ring-white/10 print:border print:border-neutral-400';
const ARC = 'M 10 60 A 50 50 0 0 1 110 60';

type Props = { language: Language };

const codes = (language: Language, list: string[]) =>
  [...new Set(list)].map((code) => messages[language].codes[code] ?? code).join(' · ');

function Pill({ severity, language }: { severity: Severity; language: Language }) {
  return (
    <span
      className={`shrink-0 rounded-full px-3 py-1 text-sm font-semibold capitalize print:border print:border-black ${PILL[severity]}`}
    >
      {messages[language].severity[severity]}
    </span>
  );
}

function Gauge({ score, language }: { score: number; language: Language }) {
  const t = messages[language];
  const label = getScoreLabel(score);
  return (
    <div
      role="meter"
      aria-label={t.riskScore}
      aria-valuemin={1}
      aria-valuemax={10}
      aria-valuenow={score}
      aria-valuetext={`${score} / 10, ${t.scoreLabel[label]}`}
      className="relative w-44 shrink-0"
    >
      <svg viewBox="0 0 120 70" aria-hidden="true">
        <path
          d={ARC}
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.16"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d={ARC}
          fill="none"
          stroke={TONE[label].stroke}
          strokeWidth="10"
          strokeLinecap="round"
          pathLength="10"
          strokeDasharray={`${score} 10`}
        />
      </svg>
      <p dir="ltr" className="absolute inset-x-0 bottom-0 text-center text-4xl font-extrabold">
        {score}
        <span className="text-xl font-semibold text-white/70">/10</span>
      </p>
    </div>
  );
}

/** The saved document at a glance: what it is, when it was analysed, and the score. */
export function ReportSummary({ summary, language }: { summary: SavedSummary } & Props) {
  const t = messages[language];
  const label = getScoreLabel(summary.score);
  const isPdf = summary.sourceType === 'PDF';
  const when = new Intl.DateTimeFormat(language === 'ur' ? 'ur-PK' : 'en-US', {
    dateStyle: 'medium',
  }).format(new Date(summary.createdAt));

  return (
    <section
      aria-label="Document summary"
      className={`${PANEL} grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-[minmax(0,1fr)_1px_minmax(0,1.2fr)] md:items-center`}
    >
      <div className="flex items-center gap-4">
        <span className="grid size-20 shrink-0 place-items-center rounded-2xl bg-white/[0.06] ring-1 ring-white/10 print:hidden">
          {isPdf ? (
            <FilePdf className="size-12 text-red-400" />
          ) : (
            <Clipboard className="size-12 text-[#34f5b4]" />
          )}
        </span>
        <div className="min-w-0">
          <h2 dir="auto" className="text-xl font-bold break-words">
            {summary.title}
          </h2>
          <p className="mt-1 text-sm text-white/75">
            <bdi>{when}</bdi> · {isPdf ? 'PDF document' : t.pastedText}
          </p>
          <p
            lang="en"
            dir="ltr"
            className="mt-2 inline-flex items-center gap-2 font-medium text-[#34f5b4]"
          >
            <CheckCircle className="size-5" /> Analysis Complete
          </p>
        </div>
      </div>

      <div aria-hidden="true" className="hidden h-24 bg-white/15 md:block" />

      <div className="flex flex-wrap items-center justify-center gap-6">
        <Gauge score={summary.score} language={language} />
        <div className="max-w-60">
          <p className={`text-3xl font-extrabold ${TONE[label].text}`}>{t.scoreLabel[label]}</p>
          <p className="text-sm text-white/80">{t.verdict[label]}</p>
          <p className="mt-1 text-sm text-white/70">{t.scale}</p>
        </div>
      </div>
    </section>
  );
}

type FindingsProps = { findings: Finding[]; explanations: Explanation[] } & Props;

/** One tile per category, worst first. Categories with no finding say so with an N/A tag. */
export function KeyFindingsGrid({ findings, explanations, language }: FindingsProps) {
  const t = messages[language];
  const rows = (Object.keys(t.category) as Category[])
    .map((category) => {
      const found = findings.filter((f) => f.category === category);
      const severity = worstSeverity(found);
      const explanation = explanations.find(
        (e) => e.category === category && e.severity === severity,
      );
      const text = !severity
        ? t.notFound
        : explanation
          ? language === 'ur'
            ? explanation.textUr
            : explanation.textEn
          : found.find((f) => f.severity === severity)!.evidenceText;
      return { category, severity, text };
    })
    .sort((a, b) => rank(b.severity) - rank(a.severity));

  return (
    <section aria-label={t.keyFindings} className={PANEL}>
      <h2 className="mb-4 text-xl font-bold">{t.keyFindings}</h2>
      <ul className="grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-2">
        {rows.map(({ category, severity, text }) => (
          <li key={category} className={`${ROW} flex items-center gap-4 p-4`}>
            <span
              className={`grid size-12 shrink-0 place-items-center rounded-xl ring-1 print:hidden ${
                severity
                  ? 'bg-[#34f5b4]/10 text-[#34f5b4] ring-[#34f5b4]/30'
                  : 'bg-white/5 text-white/40 ring-white/10'
              }`}
            >
              <CategoryIcon category={category} className="size-6" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{t.category[category]}</p>
              <p className="line-clamp-2 text-sm text-white/70">{text}</p>
            </div>
            {severity ? (
              <Pill severity={severity} language={language} />
            ) : (
              <span className="shrink-0 rounded-full bg-white/15 px-3 py-1 text-sm font-semibold text-white/80 print:border print:border-black">
                N/A
              </span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The riskiest clauses first. Three are shown; "View all" opens the rest. */
export function ClauseHighlights({ findings, language }: { findings: Finding[] } & Props) {
  const t = messages[language];
  const [showAll, setShowAll] = useState(false);
  const sorted = [...findings].sort(
    (a, b) =>
      rank(b.severity) - rank(a.severity) ||
      Number(b.countedInScore) - Number(a.countedInScore) ||
      b.confidence - a.confidence ||
      a.clausePosition - b.clausePosition,
  );
  const visible = showAll ? sorted : sorted.slice(0, 3);

  return (
    <section aria-label={t.clausesHeading} className={PANEL}>
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="text-xl font-bold">{t.clausesHeading}</h2>
        {sorted.length > 3 && (
          <button
            type="button"
            aria-expanded={showAll}
            onClick={() => setShowAll(!showAll)}
            className="fp-btn border border-[#34f5b4]/60 px-4 py-1.5 text-sm text-[#34f5b4] hover:bg-[#34f5b4]/10 print:hidden"
          >
            {showAll ? 'Show less' : `View all (${sorted.length})`}
          </button>
        )}
      </div>
      {sorted.length === 0 && <p>{t.nothingFound}</p>}
      <ul className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-3">
        {visible.map((f) => (
          <li
            key={`${f.category}-${f.evidenceStart}`}
            className={`${ROW} flex flex-col gap-3 border-s-4 p-4 ${BAR[f.severity]}`}
          >
            <div className="flex flex-wrap items-center gap-2">
              <Pill severity={f.severity} language={language} />
              <h3 className="text-sm font-semibold">{t.category[f.category]}</h3>
            </div>
            <blockquote lang="en" dir="ltr" className="font-medium">
              “{f.evidenceText}”
            </blockquote>
            <p className="mt-auto text-sm text-white/70">
              {t.clause} {f.clausePosition}
              {!f.countedInScore && ` · ${t.repeat}`}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Plain-language explanation of each risk that was found, with the reasons behind it. */
export function PlainLanguage({ findings, explanations, language }: FindingsProps) {
  const t = messages[language];
  const rows = (Object.keys(t.category) as Category[])
    .flatMap((category) => {
      const found = findings.filter((f) => f.category === category);
      const severity = worstSeverity(found);
      if (!severity) return [];
      const explanation = explanations.find(
        (e) => e.category === category && e.severity === severity,
      );
      return [{ category, severity, found, explanation }];
    })
    .sort((a, b) => rank(b.severity) - rank(a.severity));

  return (
    <section aria-label="What this means" className={PANEL}>
      <h2 className="mb-4 text-xl font-bold">What this means</h2>
      {rows.length === 0 && <p>{t.nothingFound}</p>}
      <ul className="flex flex-col gap-4">
        {rows.map(({ category, severity, found, explanation }) => {
          const protections = found.flatMap((f) => f.safeguards);
          return (
            <li key={category} className={`${ROW} flex flex-col gap-2 p-4`}>
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-semibold">{t.category[category]}</h3>
                <Pill severity={severity} language={language} />
              </div>
              {explanation && <p>{language === 'ur' ? explanation.textUr : explanation.textEn}</p>}
              <p className="text-sm text-white/70">
                {t.why}:{' '}
                {codes(
                  language,
                  found.flatMap((f) => f.reasons),
                )}
              </p>
              {protections.length > 0 && (
                <p className="text-sm text-white/70">
                  {t.protections}: {codes(language, protections)}
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function AnalyzeAnotherBanner() {
  return (
    <section
      aria-label="Analyze another document"
      className="fp-glass fp-glow flex flex-wrap items-center justify-between gap-6 rounded-3xl p-6 sm:p-8 print:hidden"
    >
      <div className="flex items-center gap-5">
        <ShieldCheck className="size-14 shrink-0 text-[#34f5b4]" />
        <div>
          <p className="text-3xl font-extrabold">Be Informed. Stay Safe.</p>
          <p className="text-white/80">Make confident decisions about your contracts.</p>
        </div>
      </div>
      <Link href={routes.analyze} className="fp-btn fp-btn-primary px-8 py-4 text-lg">
        <Bolt className="size-5" /> Analyze Another Document
      </Link>
    </section>
  );
}

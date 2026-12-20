import {
  getScoreLabel,
  messages,
  worstSeverity,
  type AnalysisResult,
  type Category,
  type Language,
  type ScoreLabel,
  type Severity,
} from '@/entities/analysis';
import { formatSize, type SourceInfo } from '@/features/analyze-document';
import { CategoryIcon } from './category-icons';

type Result = Pick<AnalysisResult, 'findings' | 'explanations'>;
type Props = { language: Language };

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
const VERDICT: Record<ScoreLabel, string> = {
  'Low risk': 'bg-emerald-500/10 text-emerald-300 ring-emerald-400/40',
  'Medium risk': 'bg-orange-400/10 text-orange-300 ring-orange-400/40',
  'High risk': 'bg-red-500/10 text-red-300 ring-red-400/40',
};
const RANK: Record<Severity, number> = { HIGH: 3, MEDIUM: 2, LOW: 1 };

const CARD = 'rounded-2xl bg-white/[0.04] ring-1 ring-white/10';
const ARC = 'M 10 60 A 50 50 0 0 1 110 60';

function Pill({ severity, language }: { severity: Severity; language: Language }) {
  return (
    <span className={`rounded-full px-3 py-1 text-sm font-semibold capitalize ${PILL[severity]}`}>
      {messages[language].severity[severity]}
    </span>
  );
}

export function RiskGauge({ score, language }: { score: number; language: Language }) {
  const t = messages[language];
  const label = getScoreLabel(score);
  return (
    <div className="flex flex-col items-center gap-4">
      <div
        role="meter"
        aria-label={t.riskScore}
        aria-valuemin={1}
        aria-valuemax={10}
        aria-valuenow={score}
        aria-valuetext={`${score} / 10, ${t.scoreLabel[label]}`}
        className="relative w-full max-w-xs"
      >
        <svg viewBox="0 0 120 70" aria-hidden="true">
          <defs>
            <linearGradient
              id="fp-risk-arc"
              gradientUnits="userSpaceOnUse"
              x1="10"
              y1="0"
              x2="110"
              y2="0"
            >
              <stop offset="0" stopColor="#22c55e" />
              <stop offset="0.5" stopColor="#eab308" />
              <stop offset="1" stopColor="#ef4444" />
            </linearGradient>
          </defs>
          <path
            d={ARC}
            fill="none"
            stroke="rgb(255 255 255 / 0.14)"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d={ARC}
            fill="none"
            stroke="url(#fp-risk-arc)"
            strokeWidth="10"
            strokeLinecap="round"
            pathLength="10"
            strokeDasharray={`${score} 10`}
          />
        </svg>
        <p dir="ltr" className="absolute inset-x-0 bottom-0 text-center text-5xl font-extrabold">
          {score}
          <span className="text-2xl font-semibold text-white/70"> / 10</span>
        </p>
      </div>
      <div className={`w-full rounded-2xl p-4 text-center ring-1 ${VERDICT[label]}`}>
        <p className="text-2xl font-bold">{t.scoreLabel[label]}</p>
        <p className="text-sm text-white/80">{t.verdict[label]}</p>
      </div>
      <p className="text-sm text-white/70">{t.scale}</p>
    </div>
  );
}

export function KeyFindings({ result, language }: { result: Result } & Props) {
  const t = messages[language];
  const rows = (Object.keys(t.category) as Category[])
    .flatMap((category) => {
      const found = result.findings.filter((f) => f.category === category);
      const severity = worstSeverity(found);
      if (severity === null) return [];
      return [
        { category, severity, quote: found.find((f) => f.severity === severity)!.evidenceText },
      ];
    })
    .sort((a, b) => RANK[b.severity] - RANK[a.severity]);

  return (
    <div className={`${CARD} flex flex-col gap-3 p-5`}>
      <h2 className="text-xl font-bold">{t.keyFindings}</h2>
      {rows.length === 0 && <p>{t.nothingFound}</p>}
      <ul className="flex flex-col gap-3">
        {rows.map((row) => (
          <li key={row.category} className="flex items-center gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-[#34f5b4]/10 text-[#34f5b4] ring-1 ring-[#34f5b4]/30">
              <CategoryIcon category={row.category} className="size-6" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{t.category[row.category]}</p>
              <p lang="en" dir="ltr" className="line-clamp-2 text-sm text-white/70">
                “{row.quote}”
              </p>
            </div>
            <Pill severity={row.severity} language={language} />
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ClauseCards({ result, language }: { result: Result } & Props) {
  const t = messages[language];
  if (result.findings.length === 0) return null;
  const codes = (list: string[]) =>
    [...new Set(list)].map((code) => t.codes[code] ?? code).join(' · ');

  return (
    <div className="fp-glass flex flex-col gap-4 rounded-3xl p-6 sm:p-8">
      <h2 className="text-2xl font-bold">{t.clausesHeading}</h2>
      <ul className="flex flex-col gap-4">
        {result.findings.map((f) => {
          const explanation = (result.explanations ?? []).find(
            (e) => e.category === f.category && e.severity === f.severity,
          );
          return (
            <li
              key={`${f.category}-${f.evidenceStart}`}
              className={`${CARD} grid gap-5 border-s-4 p-5 lg:grid-cols-[1.1fr_1fr_1fr] ${BAR[f.severity]}`}
            >
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-3">
                  <Pill severity={f.severity} language={language} />
                  <h3 className="font-semibold">{t.category[f.category]}</h3>
                </div>
                <blockquote lang="en" dir="ltr" className="text-lg font-medium">
                  “{f.evidenceText}”
                </blockquote>
                <p className="text-sm text-white/70">
                  {t.clause} {f.clausePosition}
                </p>
                <p className="text-sm text-white/70">
                  {t.why}: {codes(f.reasons)}
                </p>
                {f.safeguards.length > 0 && (
                  <p className="text-sm text-white/70">
                    {t.protections}: {codes(f.safeguards)}
                  </p>
                )}
                {!f.countedInScore && <p className="text-sm text-white/70">{t.repeat}</p>}
              </div>
              {explanation && (
                <>
                  <div lang="en" dir="ltr" className="border-white/10 lg:border-s lg:ps-5">
                    <h4 className="mb-1 font-semibold">Explanation (English)</h4>
                    <p className="text-white/85">{explanation.textEn}</p>
                  </div>
                  <div lang="ur" dir="rtl" className="border-white/10 lg:border-s lg:ps-5">
                    <h4 className="mb-1 font-semibold">تشریح (اردو)</h4>
                    <p className="text-white/85">{explanation.textUr}</p>
                  </div>
                </>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export type ResultSource = SourceInfo & { analyzedAt: Date };

export function DocumentDetails({
  result,
  source,
  language,
}: { result: Pick<AnalysisResult, 'text' | 'pageCount'>; source?: ResultSource } & Props) {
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
  return (
    <div className={`${CARD} p-5`}>
      <h2 className="mb-3 text-xl font-bold">{t.detailsHeading}</h2>
      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
        {rows.map(([name, value]) => (
          <div key={name} className="contents">
            <dt className="text-white/70">{name}</dt>
            <dd lang="en" dir="ltr" className="text-start font-medium break-all">
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** Bands match getScoreLabel: 1–3 low, 4–6 medium, 7–10 high. */
export function ScoreGuide({ score, language }: { score: number } & Props) {
  const t = messages[language];
  const bands: { label: Severity; width: string; color: string }[] = [
    { label: 'LOW', width: '30%', color: 'bg-emerald-500' },
    { label: 'MEDIUM', width: '30%', color: 'bg-orange-400' },
    { label: 'HIGH', width: '40%', color: 'bg-red-500' },
  ];
  return (
    <div className={`${CARD} p-5`}>
      <h2 className="text-xl font-bold">{t.guideHeading}</h2>
      <p className="mb-8 text-sm text-white/70">{t.guideNote}</p>
      <div dir="ltr" className="relative">
        <span
          className="absolute -top-7 -translate-x-1/2 rounded-full bg-white px-3 py-0.5 text-sm font-bold text-black"
          style={{ left: `${((score - 0.5) / 10) * 100}%` }}
        >
          {score}/10
        </span>
        <div className="flex h-3 overflow-hidden rounded-full">
          {bands.map((b) => (
            <span key={b.label} className={b.color} style={{ width: b.width }} />
          ))}
        </div>
        <div className="mt-2 flex text-xs text-white/70">
          {bands.map((b) => (
            <span key={b.label} className="capitalize" style={{ width: b.width }}>
              {t.severity[b.label]}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

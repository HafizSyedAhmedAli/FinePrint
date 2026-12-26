import type { ComponentType, SVGProps } from 'react';
import { Database, Info, Refresh, ShieldCheck, Tag } from '@/shared/ui';

type Row = {
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  name: string;
  note: string;
  level: 'High' | 'Medium' | 'Low';
};

const ROWS: Row[] = [
  { icon: Refresh, name: 'Automatic Renewal', note: 'May renew without consent.', level: 'High' },
  { icon: Tag, name: 'Price Changes', note: 'Prices may change anytime.', level: 'Medium' },
  { icon: Database, name: 'Data Sharing', note: 'Your data may be shared.', level: 'Low' },
];

const BADGE: Record<Row['level'], string> = {
  High: 'bg-gradient-to-b from-red-500 to-red-700 text-white shadow-[0_0_14px_-2px_rgb(239_68_68/0.7)]',
  Medium:
    'bg-gradient-to-b from-amber-400 to-amber-600 text-black shadow-[0_0_14px_-2px_rgb(245_158_11/0.7)]',
  Low: 'bg-[#0f6b4c] text-[#6dffd0] ring-1 ring-[#34f5b4]/50',
};
const TILE: Record<Row['level'], string> = {
  High: 'text-[#34f5b4] bg-[#34f5b4]/10 ring-[#34f5b4]/30',
  Medium: 'text-amber-400 bg-amber-400/10 ring-amber-400/30',
  Low: 'text-sky-400 bg-sky-400/10 ring-sky-400/30',
};

/** A static illustration of a result. It is an example, never real analysis output. */
export function ExampleResultCard() {
  return (
    <figure
      aria-label="Example of a FinePrint result"
      className="fp-glass fp-glow relative z-10 p-5 sm:p-6"
    >
      <figcaption className="flex items-center justify-between">
        <span className="flex items-center gap-2 text-sm font-semibold">
          <ShieldCheck className="size-5 text-[#34f5b4]" />
          FinePrint
        </span>
        <span className="rounded-full bg-[#34f5b4]/15 px-3 py-1 text-xs font-medium text-[#34f5b4] ring-1 ring-[#34f5b4]/40">
          Example result ✓
        </span>
      </figcaption>

      <div className="mt-5 grid gap-6 border-t border-white/10 pt-5 sm:grid-cols-[0.95fr_1.25fr]">
        <div>
          <p className="text-sm font-semibold">Consumer Safety Score</p>
          <div className="relative mx-auto mt-4 w-48">
            <svg viewBox="0 0 120 68" className="w-full overflow-visible" aria-hidden="true">
              <defs>
                <linearGradient id="gauge" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0" stopColor="#f59e0b" />
                  <stop offset="1" stopColor="#ef4444" />
                </linearGradient>
                <filter id="gauge-glow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="2.5" />
                </filter>
              </defs>
              <path
                d="M10 60 A50 50 0 0 1 110 60"
                pathLength={100}
                stroke="rgb(255 255 255 / 0.1)"
                strokeWidth="9"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M10 60 A50 50 0 0 1 110 60"
                pathLength={100}
                stroke="#ef4444"
                strokeOpacity="0.6"
                strokeWidth="9"
                strokeLinecap="round"
                fill="none"
                filter="url(#gauge-glow)"
                className="fp-gauge-arc"
              />
              <path
                d="M10 60 A50 50 0 0 1 110 60"
                pathLength={100}
                stroke="url(#gauge)"
                strokeWidth="9"
                strokeLinecap="round"
                fill="none"
                className="fp-gauge-arc"
              />
            </svg>
            <p className="absolute inset-x-0 bottom-0 text-center text-5xl leading-none font-bold">
              8<span className="ml-1 text-xl font-normal text-white/75">/ 10</span>
            </p>
          </div>
          <div className="mt-5 flex items-center gap-3 rounded-xl bg-gradient-to-r from-red-500/25 to-red-500/5 p-3 ring-1 ring-red-400/40">
            <Info className="size-9 shrink-0 text-red-300 drop-shadow-[0_0_8px_rgb(248_113_113/0.7)]" />
            <p className="text-xs leading-tight text-white/65">
              <span className="block text-base font-semibold text-red-300">High risk</span>
              Several risky clauses found. 1 = lowest risk, 10 = highest.
            </p>
          </div>
        </div>

        <div>
          <p className="text-sm font-semibold">Key Findings</p>
          <ul className="mt-4 space-y-3">
            {ROWS.map(({ icon: I, name, note, level }, i) => (
              <li
                key={name}
                className="fp-rise flex items-center gap-3 rounded-xl bg-white/[0.05] p-3 ring-1 ring-white/[0.07]"
                style={{ animationDelay: `${0.5 + i * 0.15}s` }}
              >
                <span
                  className={`grid size-11 shrink-0 place-items-center rounded-lg ring-1 ${TILE[level]}`}
                >
                  <I className="size-6" />
                </span>
                <p className="flex-1 text-xs leading-tight text-white/60">
                  <span className="block text-sm font-medium text-white">{name}</span>
                  {note}
                </p>
                <span
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold ${BADGE[level]}`}
                >
                  {level}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </figure>
  );
}

import Link from 'next/link';
import { routes } from '@/shared/config';
import { Bolt, Lock, Play, ShieldCheck } from '@/shared/ui';
import { ExampleResultCard } from './example-result-card';
import { FloatingDoc } from './illustrations';

const TRUST = [
  { icon: ShieldCheck, title: 'Your data', sub: 'is secure' },
  { icon: Bolt, title: 'No legal advice', sub: '— just awareness' },
  { icon: Lock, title: 'Documents aren’t', sub: 'stored by default' },
];

export function Hero() {
  return (
    <section
      id="top"
      className="mx-auto grid max-w-6xl gap-12 px-5 pt-16 pb-20 lg:grid-cols-[1.05fr_1fr] lg:items-center"
    >
      <div>
        <p className="fp-rise mb-7 inline-flex items-center gap-2 rounded-full border border-[#34f5b4]/35 bg-[#34f5b4]/10 px-3.5 py-1.5 text-xs font-medium text-[#34f5b4] shadow-[0_0_24px_-6px_rgb(52_245_180/0.6)]">
          <span className="size-1.5 rounded-full bg-[#34f5b4] shadow-[0_0_8px_#34f5b4]" />
          AI-Powered Contract Analyzer
          <span aria-hidden="true">+</span>
        </p>
        <h1
          className="fp-rise text-[3.4rem] leading-[1.04] font-extrabold tracking-tight sm:text-[4.2rem]"
          style={{ animationDelay: '0.08s' }}
        >
          Know what’s hidden in the{' '}
          <span className="fp-grad-text drop-shadow-[0_0_28px_rgb(52_245_180/0.45)]">
            fine print.
          </span>
        </h1>
        <p
          className="fp-rise mt-7 max-w-md text-lg leading-relaxed text-white/85"
          style={{ animationDelay: '0.16s' }}
        >
          Upload a contract or paste its text, and let{' '}
          <strong className="font-semibold text-white">FinePrint</strong> highlight risky clauses,
          explain them in simple words, and give you a{' '}
          <strong className="font-semibold text-white">Consumer Safety Score.</strong>
        </p>
        <div className="fp-rise mt-9 flex flex-wrap gap-3.5" style={{ animationDelay: '0.24s' }}>
          <Link href={routes.analyze} className="fp-btn fp-btn-primary fp-shine px-7 py-3.5">
            Analyze a Contract{' '}
            <span className="fp-arrow" aria-hidden="true">
              →
            </span>
          </Link>
          <a href="#how-it-works" className="fp-btn fp-btn-ghost px-7 py-3.5 font-medium">
            <Play className="size-4" /> See How It Works
          </a>
        </div>
        <ul
          className="fp-rise mt-10 flex flex-wrap gap-x-9 gap-y-4 text-xs text-white/65"
          style={{ animationDelay: '0.32s' }}
        >
          {TRUST.map(({ icon: I, title, sub }) => (
            <li key={title} className="flex items-center gap-3">
              <I className="size-8 text-[#34f5b4] drop-shadow-[0_0_8px_rgb(52_245_180/0.6)]" />
              <span className="leading-tight">
                <span className="block text-sm font-medium text-white">{title}</span>
                {sub}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="relative pt-20 lg:pt-32">
        <FloatingDoc
          className="fp-float pointer-events-none absolute -top-6 right-2 z-0 w-56 opacity-90 drop-shadow-[0_20px_30px_rgb(0_0_0/0.5)]"
          style={{ '--r': '14deg', transform: 'rotate(14deg)' } as React.CSSProperties}
          aria-hidden="true"
        />
        <ExampleResultCard />
      </div>
    </section>
  );
}

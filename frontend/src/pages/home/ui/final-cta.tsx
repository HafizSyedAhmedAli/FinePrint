import Link from 'next/link';
import { routes } from '@/shared/config';
import { Rocket } from './illustrations';

export function FinalCta() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-8">
      <div className="fp-reveal relative flex flex-col items-start justify-between gap-6 overflow-hidden rounded-2xl bg-gradient-to-r from-[#0a6b4c] via-[#10a374] to-[#17c88c] p-8 shadow-[0_0_80px_-20px_rgb(52_245_180/0.6)] ring-1 ring-white/25 sm:flex-row sm:items-center sm:px-10">
        <div className="pointer-events-none absolute -top-20 -left-10 size-72 rounded-full bg-white/10 blur-3xl" />
        <div className="relative flex items-center gap-6">
          <Rocket
            className="fp-float hidden size-24 shrink-0 text-white sm:block"
            style={{ '--r': '0deg' } as React.CSSProperties}
            aria-hidden="true"
          />
          <div>
            <h2 className="text-3xl font-bold tracking-tight">
              Don’t sign blindly. Use FinePrint.
            </h2>
            <p className="mt-1 text-white/90">A smarter, safer way to read contracts.</p>
          </div>
        </div>
        <Link
          href={routes.analyze}
          className="fp-btn fp-shine relative bg-white px-8 py-3.5 text-[#03140f] shadow-[0_10px_30px_-10px_rgb(0_0_0/0.5)] hover:-translate-y-0.5"
        >
          Analyze a Contract{' '}
          <span className="fp-arrow" aria-hidden="true">
            →
          </span>
        </Link>
      </div>
    </section>
  );
}

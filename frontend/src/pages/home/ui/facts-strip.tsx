import { Database, Globe, Lock, Scales } from '@/shared/ui';
import { BigShield } from './illustrations';

// Only things that are true of the product by design. No usage or uptime claims.
const FACTS = [
  { icon: Scales, value: '6', label: 'Risk categories covered' },
  { icon: Globe, value: '2', label: 'Languages: English and Urdu' },
  { icon: Database, value: '1–10', label: 'Consumer Safety Score' },
  { icon: Lock, value: '0', label: 'Documents stored by default' },
];

export function FactsStrip() {
  return (
    <section
      id="privacy"
      className="mx-auto grid max-w-6xl scroll-mt-20 items-center gap-6 px-5 py-14 lg:grid-cols-[1fr_200px]"
    >
      <div className="fp-reveal">
        <h2 className="text-3xl font-bold tracking-tight">Built for Smart Consumers</h2>
        <p className="mt-1.5 text-white/70">Be informed. Make safer choices.</p>
        <ul className="mt-8 grid grid-cols-2 gap-x-6 gap-y-7 lg:grid-cols-4">
          {FACTS.map(({ icon: I, value, label }) => (
            <li
              key={label}
              className="flex items-center gap-3.5 lg:border-l lg:border-white/10 lg:pl-5 lg:first:border-0 lg:first:pl-0"
            >
              <I className="size-10 shrink-0 text-[#34f5b4] drop-shadow-[0_0_10px_rgb(52_245_180/0.5)]" />
              <p className="text-sm leading-tight text-white/60">
                <span className="block text-3xl font-bold text-white">{value}</span>
                {label}
              </p>
            </li>
          ))}
        </ul>
      </div>
      <BigShield className="mx-auto hidden w-44 lg:block" aria-hidden="true" />
    </section>
  );
}

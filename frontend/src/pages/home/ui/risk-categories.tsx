import { Database, Refresh, Scales, ShieldCheck, Tag, XCircle } from '@/shared/ui';
import { SectionTitle } from './how-it-works';

const CATEGORIES = [
  { icon: Refresh, name: 'Automatic Renewal', note: 'Avoid unwanted renewals.' },
  { icon: XCircle, name: 'Cancellation', note: 'Know your exit options.' },
  { icon: Tag, name: 'Price Changes', note: 'Spot future price hikes.' },
  { icon: Database, name: 'Data Sharing', note: 'Understand how your data is used.' },
  { icon: Scales, name: 'Arbitration', note: 'Know where disputes go.' },
  { icon: ShieldCheck, name: 'Liability', note: 'Know your legal exposure.' },
];

export function RiskCategories() {
  return (
    <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-14">
      <SectionTitle sub="We cover the most important consumer risks:">
        Key <span className="fp-grad-text">Risk</span> Categories
      </SectionTitle>
      <ul className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CATEGORIES.map(({ icon: I, name, note }) => (
          <li key={name} className="fp-glass fp-card fp-reveal flex items-center gap-4 px-5 py-5">
            <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-[#34f5b4]/10 ring-1 ring-[#34f5b4]/30">
              <I className="size-7 text-[#34f5b4]" />
            </span>
            <p className="text-sm leading-snug text-white/60">
              <span className="block text-base font-semibold text-white">{name}</span>
              {note}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

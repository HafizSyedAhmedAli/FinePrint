import { Backdrop } from './backdrop';
import { SlimFooter } from './site-footer';
import { SiteHeader } from './site-header';
import { Bolt, Scales, ShieldCheck } from '@/shared/ui';
import { ContractIllustration } from './contract-illustration';

const POINTS = [
  { icon: ShieldCheck, title: 'Privacy First', text: 'Your documents are never stored' },
  { icon: Scales, title: 'Understand Better', text: 'Get clear explanations in English & Urdu' },
  { icon: Bolt, title: 'Be Safer', text: 'Know the risks before you agree' },
];

type Props = {
  /** First line of the headline, above the FinePrint wordmark. */
  headline: string;
  tagline: string;
  children: React.ReactNode;
};

/** Page frame shared by sign in and create account: promo on the left, the form card on the right. */
export function AuthShell({ headline, tagline, children }: Props) {
  return (
    <div className="fp-page flex flex-col">
      <Backdrop />
      <SiteHeader variant="auth" />
      <main className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-10 px-5 py-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <section className="fp-rise">
          <p className="inline-flex items-center gap-2 rounded-full bg-[#34f5b4]/10 px-4 py-2 text-sm font-medium text-[#34f5b4] ring-1 ring-[#34f5b4]/25">
            <ShieldCheck className="size-5" />
            Your Safety. Our Priority.
          </p>
          <h2 className="mt-5 text-5xl leading-[1.05] font-extrabold tracking-tight sm:text-6xl">
            {headline}
            <span className="relative mt-1 block w-fit text-[1.12em] italic">
              <span className="fp-grad-text drop-shadow-[0_0_30px_rgb(52_245_180/0.4)]">
                FinePrint
              </span>
              <svg
                viewBox="0 0 200 12"
                className="absolute -bottom-2 left-1 w-[92%]"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M2 8 C 60 2, 140 2, 198 6"
                  stroke="#34f5b4"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h2>
          <p className="mt-7 max-w-md text-xl leading-snug text-white/85">{tagline}</p>

          <ul className="mt-8 grid max-w-xl grid-cols-3 divide-x divide-white/15">
            {POINTS.map(({ icon: I, title, text }) => (
              <li key={title} className="px-3 text-center first:pl-0 last:pr-0">
                <I className="mx-auto size-9 text-[#34f5b4] drop-shadow-[0_0_10px_rgb(52_245_180/0.55)]" />
                <p className="mt-2 text-[0.95rem] font-semibold">{title}</p>
                <p className="mt-1 text-xs leading-snug text-white/65">{text}</p>
              </li>
            ))}
          </ul>

          <ContractIllustration className="mt-6 hidden w-full max-w-lg lg:block" />
        </section>

        <section className="fp-rise" style={{ animationDelay: '0.12s' }}>
          <div className="fp-glass fp-glow rounded-3xl p-7 sm:p-9">{children}</div>
        </section>
      </main>
      <SlimFooter />
    </div>
  );
}

/** Round logo badge at the top of the form card. */
export function CardBadge({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto grid size-[4.5rem] place-items-center rounded-full bg-[#04201a] text-[#34f5b4] shadow-[0_0_30px_-4px_rgb(52_245_180/0.55)] ring-2 ring-[#34f5b4]/70 [&>svg]:size-10">
      {children}
    </div>
  );
}

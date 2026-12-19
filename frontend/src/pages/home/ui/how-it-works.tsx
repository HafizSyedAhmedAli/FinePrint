import { CheckCircle, SearchDoc, Upload } from '@/shared/ui';

const STEPS = [
  {
    icon: Upload,
    title: 'Upload or Paste',
    text: 'Add a text-based PDF or paste your contract text.',
  },
  {
    icon: SearchDoc,
    title: 'Find Risks',
    text: 'FinePrint splits the document into clauses and flags the risky ones.',
  },
  {
    icon: CheckCircle,
    title: 'Understand Before You Agree',
    text: 'Get clear explanations in English and Urdu with a 1–10 score.',
  },
];

export function SectionTitle({
  children,
  sub,
  lines = false,
}: {
  children: React.ReactNode;
  sub: string;
  lines?: boolean;
}) {
  return (
    <div className="fp-reveal text-center">
      <h2
        className={`text-3xl font-bold tracking-tight sm:text-4xl ${lines ? 'fp-title-lines' : ''}`}
      >
        <span>{children}</span>
      </h2>
      <p className="mt-2.5 text-white/70">{sub}</p>
    </div>
  );
}

function Arrow() {
  return (
    <svg
      viewBox="0 0 80 20"
      className="hidden w-20 shrink-0 text-[#34f5b4] md:block"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M2 10h66"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeDasharray="5 7"
        className="fp-dash-flow"
      />
      <path
        d="M62 4l8 6-8 6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function HowItWorks() {
  return (
    <section id="how-it-works" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-16">
      <SectionTitle lines sub="Get clear, actionable insights in just a few simple steps.">
        How Fine<span className="fp-grad-text">Print</span> Works
      </SectionTitle>
      <ol className="mt-12 flex flex-col items-center gap-10 md:flex-row md:items-start md:justify-between md:gap-2">
        {STEPS.flatMap(({ icon: I, title, text }, i) => {
          const step = (
            <li key={title} className="fp-reveal flex w-64 flex-col items-center text-center">
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-full bg-gradient-to-b from-[#3df5b5] to-[#0fbf86] text-lg font-bold text-[#03140f] shadow-[0_0_24px_rgb(52_245_180/0.55)]">
                  {i + 1}
                </span>
                <I className="size-14 text-[#34f5b4] drop-shadow-[0_0_12px_rgb(52_245_180/0.5)]" />
              </div>
              <h3 className="mt-5 text-xl font-semibold">{title}</h3>
              <p className="mt-2 text-white/65">{text}</p>
            </li>
          );
          return i < STEPS.length - 1
            ? [
                step,
                <li key={`a${i}`} aria-hidden="true" className="mt-5 hidden md:block">
                  <Arrow />
                </li>,
              ]
            : [step];
        })}
      </ol>
    </section>
  );
}

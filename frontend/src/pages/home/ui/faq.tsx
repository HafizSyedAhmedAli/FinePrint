import { Plus } from '@/shared/ui';
import { BooksBubble } from './illustrations';

const FAQS = [
  {
    q: 'Is FinePrint a legal advisor?',
    a: 'No. FinePrint is a consumer-awareness tool. It points out clauses worth a second look and explains them in plain language, but it is not a law firm. For a decision that matters, ask a qualified lawyer.',
  },
  {
    q: 'Is my data stored?',
    a: 'Not by default. An anonymous analysis is shown to you and nothing is kept. If you sign in and choose to save a result, you can delete it, or erase everything stored about you, at any time.',
  },
  {
    q: 'Which file types are supported?',
    a: 'Text-based PDFs (up to 10 MB) or text you paste in. Scanned PDFs that are only images are not supported yet. Contracts must be in English.',
  },
  {
    q: 'Can I get explanations in Urdu?',
    a: 'Yes. Every finding has an explanation in English and Urdu, and you can switch between them on the result page.',
  },
];

export function Faq() {
  return (
    <section
      id="faq"
      className="mx-auto grid max-w-5xl scroll-mt-20 items-center gap-8 px-5 py-14 md:grid-cols-[260px_1fr]"
    >
      <BooksBubble className="mx-auto hidden w-60 md:block" aria-hidden="true" />
      <div className="fp-reveal">
        <h2 className="text-3xl font-bold tracking-tight">Frequently Asked Questions</h2>
        <p className="mt-1.5 text-white/70">Find quick answers to common questions.</p>
        <div className="mt-6 space-y-2.5">
          {FAQS.map(({ q, a }) => (
            <details
              key={q}
              className="fp-faq group rounded-lg bg-white/[0.05] ring-1 ring-white/10 transition-colors open:bg-[#34f5b4]/[0.07] open:ring-[#34f5b4]/40 hover:ring-[#34f5b4]/30"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-3.5 text-sm font-medium">
                {q}
                <Plus className="size-5 shrink-0 text-white/80 transition-transform duration-300 group-open:rotate-45 group-open:text-[#34f5b4]" />
              </summary>
              <p className="px-4 pb-4 text-sm leading-relaxed text-white/70">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

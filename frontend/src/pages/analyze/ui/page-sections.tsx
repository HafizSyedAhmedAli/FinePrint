import { Bolt, ShieldCheck, Translate } from '@/shared/ui';

/** Honest wording: the text is sent to the server to be analysed, but not kept. */
export function PrivacyStrip() {
  return (
    <section
      aria-label="Privacy and languages"
      className="fp-glass mt-8 grid gap-6 rounded-3xl p-6 sm:grid-cols-2 sm:p-8"
    >
      <div className="flex items-center gap-4">
        <ShieldCheck className="size-10 shrink-0 text-[#34f5b4]" />
        <p className="text-white/75">
          <span className="block text-lg font-semibold text-white">Privacy Matters</span>
          Documents are not stored unless you choose to save the analysis.
        </p>
      </div>
      <div className="flex items-center gap-4">
        <Translate className="size-10 shrink-0 text-[#34f5b4]" />
        <p className="text-white/75">
          <span className="block text-lg font-semibold text-white">Bilingual Support</span>
          Explanations in both English and Urdu.
        </p>
      </div>
    </section>
  );
}

export function AnalyzeAnotherBanner({ onClick }: { onClick: () => void }) {
  return (
    <section
      aria-label="Analyze another document"
      className="fp-glass fp-glow mt-8 flex flex-wrap items-center justify-between gap-6 rounded-3xl p-6 sm:p-8"
    >
      <div className="flex items-center gap-5">
        <ShieldCheck className="size-14 shrink-0 text-[#34f5b4]" />
        <div>
          <p className="text-3xl font-extrabold">Be Informed. Stay Safe.</p>
          <p className="text-white/80">Check your next contract with FinePrint.</p>
        </div>
      </div>
      <button type="button" onClick={onClick} className="fp-btn fp-btn-primary px-8 py-4 text-lg">
        <Bolt className="size-5" /> Analyze Another Document
      </button>
    </section>
  );
}

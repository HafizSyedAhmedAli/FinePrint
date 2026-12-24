import { ShieldCheck, Translate } from '@/shared/ui';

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

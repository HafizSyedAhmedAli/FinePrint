import type { Language } from '@/entities/analysis';

const OPTIONS: { value: Language; label: string }[] = [
  { value: 'en', label: 'English' },
  { value: 'ur', label: 'اردو' },
];

type Props = { language: Language; onChange: (language: Language) => void };

export function LanguageToggle({ language, onChange }: Props) {
  return (
    <div role="group" aria-label="Explanation language" dir="ltr" className="flex gap-1 self-end">
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          type="button"
          lang={o.value}
          aria-pressed={language === o.value}
          onClick={() => onChange(o.value)}
          className="rounded border border-neutral-400 px-3 py-1 aria-pressed:bg-neutral-900 aria-pressed:text-white"
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

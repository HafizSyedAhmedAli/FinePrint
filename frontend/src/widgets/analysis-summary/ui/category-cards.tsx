import {
  messages,
  worstSeverity,
  type AnalysisResult,
  type Category,
  type Language,
} from '@/entities/analysis';

type Props = {
  result: Pick<AnalysisResult, 'findings' | 'explanations'>;
  language: Language;
};

export function CategoryCards({ result, language }: Props) {
  const t = messages[language];
  const categories = Object.keys(t.category) as Category[];
  const codes = (list: string[]) =>
    [...new Set(list)].map((code) => t.codes[code] ?? code).join(' · ');

  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {categories.map((category) => {
        const found = result.findings.filter((f) => f.category === category);
        const severity = worstSeverity(found);
        const explanation = (result.explanations ?? []).find(
          (e) => e.category === category && e.severity === severity,
        );
        const protections = found.flatMap((f) => f.safeguards);
        return (
          <li key={category} className="flex flex-col gap-2 rounded border border-neutral-400 p-3">
            <h2 className="font-semibold">{t.category[category]}</h2>
            {severity === null ? (
              <p className="text-sm">{t.notFound}</p>
            ) : (
              <>
                <p className="font-medium">
                  {t.severityHeading}: {t.severity[severity]}
                </p>
                {explanation && (
                  <p>{language === 'ur' ? explanation.textUr : explanation.textEn}</p>
                )}
                <p className="text-sm">
                  {t.why}: {codes(found.flatMap((f) => f.reasons))}
                </p>
                {protections.length > 0 && (
                  <p className="text-sm">
                    {t.protections}: {codes(protections)}
                  </p>
                )}
                {found.map((f) => (
                  <div key={f.evidenceStart}>
                    <blockquote lang="en" dir="ltr" className="border-l-4 pl-2 text-sm">
                      {f.evidenceText}
                    </blockquote>
                    {!f.countedInScore && <p className="text-sm">{t.repeat}</p>}
                  </div>
                ))}
              </>
            )}
          </li>
        );
      })}
    </ul>
  );
}

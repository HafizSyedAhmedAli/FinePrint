import { messages, type Category, type Finding, type Language } from '@/entities/analysis';

type Props = { findings: Pick<Finding, 'category'>[]; language: Language };

/** One action per category that was found, from fixed templates. Ticks are not saved. */
export function Checklist({ findings, language }: Props) {
  const t = messages[language];
  const categories = (Object.keys(t.category) as Category[]).filter((c) =>
    findings.some((f) => f.category === c),
  );

  return (
    <div className="flex flex-col gap-2">
      <h2 className="font-semibold">{t.checklistHeading}</h2>
      {categories.length === 0 ? (
        <p>{t.checklistEmpty}</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {categories.map((c) => (
            <li key={c}>
              <label className="flex items-start gap-2">
                <input type="checkbox" className="mt-2" />
                <span>{t.checklist[c]}</span>
              </label>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

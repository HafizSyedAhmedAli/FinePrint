import {
  getScoreLabel,
  splitByEvidence,
  type AnalysisResult,
  type Category,
  type Severity,
} from '@/entities/analysis';

const CATEGORY: Record<Category, string> = {
  AUTO_RENEWAL: 'Auto-renewal',
  CANCELLATION: 'Cancellation',
  PRICE_CHANGES: 'Price changes',
  DATA_SHARING: 'Data sharing',
  ARBITRATION: 'Arbitration',
  LIABILITY: 'Liability',
};

const MARK: Record<Severity, string> = {
  LOW: 'bg-yellow-200 text-black',
  MEDIUM: 'bg-orange-300 text-black',
  HIGH: 'bg-red-300 text-black',
};

export function AnalysisResultView({ result }: { result: AnalysisResult }) {
  return (
    <section aria-label="Analysis result" className="flex flex-col gap-4">
      <div>
        <p className="text-2xl font-bold">Risk score: {result.score} / 10</p>
        <p>{getScoreLabel(result.score)}</p>
        <div
          role="meter"
          aria-label="Risk score"
          aria-valuemin={1}
          aria-valuemax={10}
          aria-valuenow={result.score}
          className="h-3 rounded bg-neutral-300"
        >
          <div className="h-3 rounded bg-red-600" style={{ width: `${result.score * 10}%` }} />
        </div>
        <p className="text-sm">{result.scoreScale}</p>
      </div>

      {!result.classifier.trainedModel && (
        <p className="text-sm">
          Categories come from a keyword stand-in ({result.classifier.name} v
          {result.classifier.version}), not a trained model.
        </p>
      )}

      {result.findings.length === 0 && <p>No risky clauses were found by these checks.</p>}
      <ul className="flex flex-col gap-2">
        {result.findings.map((f) => (
          <li key={`${f.category}-${f.evidenceStart}`} className="rounded border p-3">
            <h2 className="font-semibold">{CATEGORY[f.category]}</h2>
            <p>Severity: {f.severity.toLowerCase()}</p>
            <blockquote className="text-sm">“{f.evidenceText}”</blockquote>
            {!f.countedInScore && <p className="text-sm">Repeat: not counted in the score.</p>}
          </li>
        ))}
      </ul>

      <div className="rounded border p-3 whitespace-pre-wrap">
        {splitByEvidence(result.text, result.findings).map((s, i) =>
          s.severity ? (
            <mark key={i} className={MARK[s.severity]} title={`${s.severity} severity`}>
              {s.text}
            </mark>
          ) : (
            <span key={i}>{s.text}</span>
          ),
        )}
      </div>

      <p className="text-sm font-medium">{result.disclaimer}</p>
    </section>
  );
}

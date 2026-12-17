import type { Finding, Severity } from '../model/types';

export type Segment = { text: string; severity: Severity | null };

type Span = Pick<Finding, 'evidenceStart' | 'evidenceEnd' | 'severity'>;

const RANK: Record<Severity, number> = { LOW: 1, MEDIUM: 2, HIGH: 3 };

/** Cuts the text at every evidence boundary; each piece gets the worst severity covering it. */
export function splitByEvidence(text: string, findings: Span[]): Segment[] {
  const cuts = new Set([0, text.length]);
  findings.forEach((f) => cuts.add(f.evidenceStart).add(f.evidenceEnd));
  const points = [...cuts].sort((a, b) => a - b);

  return points.slice(0, -1).map((start, i) => {
    const end = points[i + 1]!;
    let severity: Severity | null = null;
    for (const f of findings) {
      const covers = f.evidenceStart <= start && f.evidenceEnd >= end;
      if (covers && (severity === null || RANK[f.severity] > RANK[severity])) {
        severity = f.severity;
      }
    }
    return { text: text.slice(start, end), severity };
  });
}

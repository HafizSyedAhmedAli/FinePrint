import type { Severity } from './types';

export const SEVERITY_RANK: Record<Severity, number> = { LOW: 1, MEDIUM: 2, HIGH: 3 };

export function worstSeverity(findings: { severity: Severity }[]): Severity | null {
  return findings.reduce<Severity | null>(
    (worst, f) =>
      worst === null || SEVERITY_RANK[f.severity] > SEVERITY_RANK[worst] ? f.severity : worst,
    null,
  );
}

import { describe, expect, it } from 'vitest';
import { splitByEvidence } from './highlight';

const finding = (
  evidenceStart: number,
  evidenceEnd: number,
  severity: 'LOW' | 'MEDIUM' | 'HIGH',
) => ({ evidenceStart, evidenceEnd, severity });

describe('splitByEvidence', () => {
  it('returns one plain segment when there are no findings', () => {
    expect(splitByEvidence('hello', [])).toEqual([{ text: 'hello', severity: null }]);
  });

  it('marks the evidence and keeps the text around it', () => {
    expect(splitByEvidence('abcdef', [finding(2, 4, 'LOW')])).toEqual([
      { text: 'ab', severity: null },
      { text: 'cd', severity: 'LOW' },
      { text: 'ef', severity: null },
    ]);
  });

  it('uses the worst severity where findings overlap', () => {
    const segments = splitByEvidence('abcdef', [finding(0, 4, 'LOW'), finding(2, 6, 'HIGH')]);
    expect(segments).toEqual([
      { text: 'ab', severity: 'LOW' },
      { text: 'cd', severity: 'HIGH' },
      { text: 'ef', severity: 'HIGH' },
    ]);
  });
});

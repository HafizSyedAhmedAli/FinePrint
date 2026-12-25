import { describe, expect, it } from 'vitest';
import * as widget from './index';

// Pages import these by name. A missing export only fails when the page renders, or at build time.
describe('analysis-result public API', () => {
  it.each([
    'AnalyzeAnotherBanner',
    'CategoryIcon',
    'ClauseCards',
    'DetailsCard',
    'KeyFindings',
    'RiskGauge',
    'ScoreGuide',
  ])('exports %s', (name) => {
    expect((widget as Record<string, unknown>)[name]).toBeTypeOf('function');
  });
});

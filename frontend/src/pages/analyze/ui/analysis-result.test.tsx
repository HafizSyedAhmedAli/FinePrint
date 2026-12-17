import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AnalysisResultView } from './analysis-result';

const result = {
  text: 'Intro. It renews automatically.',
  classifier: { name: 'keyword-standin', version: '1', trainedModel: false },
  rulesetVersion: 'rules-1',
  score: 7,
  scoreScale: '1 = lowest risk, 10 = highest risk',
  disclaimer: 'Not legal advice.',
  findings: [
    {
      category: 'AUTO_RENEWAL' as const,
      severity: 'HIGH' as const,
      confidence: 0.6,
      clausePosition: 1,
      evidenceStart: 7,
      evidenceEnd: 31,
      evidenceText: 'It renews automatically.',
      reasons: ['AUTO_RENEWS'],
      safeguards: [],
      countedInScore: true,
    },
  ],
};

describe('AnalysisResultView', () => {
  it('shows score, highlight, finding, stand-in warning and disclaimer', () => {
    const { container } = render(<AnalysisResultView result={result} />);
    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuenow', '7');
    expect(screen.getByText('High risk')).toBeInTheDocument();
    expect(container.querySelector('mark')).toHaveTextContent('It renews automatically.');
    expect(screen.getByRole('heading', { name: 'Auto-renewal' })).toBeInTheDocument();
    expect(screen.getByText(/not a trained model/)).toBeInTheDocument();
    expect(screen.getByText('Not legal advice.')).toBeInTheDocument();
  });

  it('says when nothing was found', () => {
    render(<AnalysisResultView result={{ ...result, score: 1, findings: [] }} />);
    expect(screen.getByText(/No risky clauses were found/)).toBeInTheDocument();
  });
});

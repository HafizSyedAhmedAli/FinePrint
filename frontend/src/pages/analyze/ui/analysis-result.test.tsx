import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { AnalysisResultView } from './analysis-result';

const result = {
  sourceType: 'TEXT' as const,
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
  explanations: [
    {
      category: 'AUTO_RENEWAL' as const,
      severity: 'HIGH' as const,
      textEn: 'You could keep being charged.',
      textUr: 'آپ سے مسلسل رقم لی جا سکتی ہے۔',
      reviewed: false,
    },
  ],
};

describe('AnalysisResultView', () => {
  it('shows score, highlight, explanation, stand-in warning and disclaimer', () => {
    const { container } = render(<AnalysisResultView result={result} />);
    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuenow', '7');
    expect(screen.getByText('High risk')).toBeInTheDocument();
    expect(container.querySelector('mark')).toHaveTextContent('It renews automatically.');
    expect(screen.getByRole('heading', { name: 'Auto-renewal' })).toBeInTheDocument();
    expect(screen.getByText('You could keep being charged.')).toBeInTheDocument();
    expect(screen.getByText(/not a trained model/)).toBeInTheDocument();
    expect(screen.getByText(/does not give legal advice/)).toBeInTheDocument();
  });

  it('switches to right-to-left Urdu and keeps the document in English', async () => {
    const { container } = render(<AnalysisResultView result={result} />);
    await userEvent.click(screen.getByRole('button', { name: 'اردو' }));
    const section = screen.getByRole('region', { name: 'Analysis result' });
    expect(section).toHaveAttribute('dir', 'rtl');
    expect(section).toHaveAttribute('lang', 'ur');
    expect(screen.getByText('آپ سے مسلسل رقم لی جا سکتی ہے۔')).toBeInTheDocument();
    expect(container.querySelector('mark')!.parentElement).toHaveAttribute('dir', 'ltr');
  });

  it('still renders when the server sends no explanations', () => {
    const old: Partial<typeof result> = { ...result };
    delete old.explanations;
    render(<AnalysisResultView result={old as never} />);
    expect(screen.getByRole('heading', { name: 'Auto-renewal' })).toBeInTheDocument();
  });

  it('says when nothing was found', () => {
    render(<AnalysisResultView result={{ ...result, score: 1, findings: [], explanations: [] }} />);
    expect(screen.getByText(/No risky clauses were found/)).toBeInTheDocument();
    expect(screen.getAllByText('Not found by these checks.')).toHaveLength(6);
  });
});

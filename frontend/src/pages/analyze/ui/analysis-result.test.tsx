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
    expect(screen.queryByRole('heading', { name: 'Highlighted Clauses' })).not.toBeInTheDocument();
  });

  it('shows both languages side by side on each clause card', () => {
    render(<AnalysisResultView result={result} />);
    expect(screen.getByRole('heading', { name: 'Highlighted Clauses' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Explanation (English)' })).toBeInTheDocument();
    const urdu = screen.getByText('آپ سے مسلسل رقم لی جا سکتی ہے۔');
    expect(urdu.parentElement).toHaveAttribute('lang', 'ur');
    expect(urdu.parentElement).toHaveAttribute('dir', 'rtl');
    expect(screen.getByText('Clause 1')).toBeInTheDocument();
  });

  it('lists key findings with the worst severity first', () => {
    const more = {
      ...result,
      findings: [
        ...result.findings,
        {
          ...result.findings[0]!,
          category: 'PRICE_CHANGES' as const,
          severity: 'LOW' as const,
          evidenceStart: 40,
          evidenceEnd: 50,
          evidenceText: 'We may change prices.',
        },
      ],
    };
    render(<AnalysisResultView result={more} />);
    const list = screen.getByRole('heading', { name: 'Key Findings' }).nextElementSibling!;
    const rows = list.querySelectorAll('li');
    expect(rows[0]).toHaveTextContent('Auto-renewal');
    expect(rows[1]).toHaveTextContent('Price changes');
  });

  it('shows what we know about the document', () => {
    const source = {
      fileName: 'terms.pdf',
      fileSize: 250 * 1024,
      analyzedAt: new Date(2026, 11, 20, 22, 24),
    };
    render(<AnalysisResultView result={{ ...result, pageCount: 4 }} source={source} />);
    expect(screen.getByText('terms.pdf')).toBeInTheDocument();
    expect(screen.getByText('4')).toBeInTheDocument();
    expect(screen.getByText('250 KB')).toBeInTheDocument();
  });

  it('calls pasted text pasted text', () => {
    render(<AnalysisResultView result={result} />);
    expect(screen.getByText('Pasted text')).toBeInTheDocument();
  });

  it('marks the score on a guide where higher means more risk', () => {
    render(<AnalysisResultView result={result} />);
    expect(screen.getByText('A higher score means more risk.')).toBeInTheDocument();
    expect(screen.getByText('7/10')).toBeInTheDocument();
  });

  it('uses Urdu labels for the new sections after switching language', async () => {
    render(<AnalysisResultView result={result} />);
    await userEvent.click(screen.getByRole('button', { name: 'اردو' }));
    expect(screen.getByRole('heading', { name: 'نمایاں شقیں' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'دستاویز کی تفصیل' })).toBeInTheDocument();
  });
});

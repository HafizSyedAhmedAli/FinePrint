import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { SavedView } from './saved-view';

const detail = {
  summary: {
    id: '7',
    title: 'Netflix terms',
    sourceType: 'PDF' as const,
    score: 7,
    classifierVersion: 'keyword-standin-1',
    rulesetVersion: 'rules-1',
    createdAt: '2026-12-18T19:45:00Z',
  },
  findings: [
    {
      category: 'AUTO_RENEWAL' as const,
      severity: 'HIGH' as const,
      confidence: 0.6,
      clausePosition: 2,
      evidenceStart: 0,
      evidenceEnd: 24,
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
      textEn: 'You may be charged again.',
      textUr: 'آپ سے دوبارہ رقم لی جا سکتی ہے۔',
      reviewed: false,
    },
  ],
};

describe('SavedView', () => {
  it('shows the title, score, key finding and both explanations', () => {
    render(<SavedView detail={detail} />);
    expect(screen.getByRole('heading', { name: 'Netflix terms' })).toBeInTheDocument();
    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuenow', '7');
    expect(screen.getByRole('heading', { name: 'Key Findings' })).toBeInTheDocument();
    expect(screen.getByText('You may be charged again.')).toBeInTheDocument();
    expect(screen.getByText('آپ سے دوبارہ رقم لی جا سکتی ہے۔')).toBeInTheDocument();
    expect(screen.getByText('Clause 2')).toBeInTheDocument();
  });

  it('only shows details that are stored', () => {
    render(<SavedView detail={detail} />);
    expect(screen.getByText('Source')).toBeInTheDocument();
    expect(screen.getByText('keyword-standin-1 · rules-1')).toBeInTheDocument();
    expect(screen.queryByText('Pages')).not.toBeInTheDocument();
    expect(screen.queryByText('Size')).not.toBeInTheDocument();
  });

  it('links to the full report and the JSON download', () => {
    render(<SavedView detail={detail} />);
    expect(screen.getByRole('link', { name: 'View Full Report →' })).toHaveAttribute(
      'href',
      '/library/7/print',
    );
    expect(screen.getByRole('link', { name: 'Download JSON report' })).toHaveAttribute(
      'href',
      '/api/v1/me/analyses/7/report.json',
    );
  });

  it('says the categories come from a stand-in and the Urdu is unreviewed', () => {
    render(<SavedView detail={detail} />);
    expect(screen.getByText(/not a trained model/)).toBeInTheDocument();
    expect(screen.getByText(/not yet been reviewed/i)).toBeInTheDocument();
  });

  it('switches the labels to Urdu', async () => {
    render(<SavedView detail={detail} />);
    await userEvent.click(screen.getByRole('button', { name: 'اردو' }));
    expect(screen.getByRole('heading', { name: 'نمایاں شقیں' })).toBeInTheDocument();
    expect(screen.getByText('ماخذ')).toBeInTheDocument();
  });
});

import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const api = vi.hoisted(() => ({ getSaved: vi.fn(), deleteSaved: vi.fn() }));
const nav = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock('@/entities/analysis', async (original) => ({ ...(await original()), ...api }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: nav.push }) }));

import { Report } from './report';

const finding = (category: string, severity: string, position: number) => ({
  category,
  severity,
  confidence: 0.9,
  clausePosition: position,
  evidenceStart: position * 100,
  evidenceEnd: position * 100 + 40,
  evidenceText: `Evidence for ${category} ${position}`,
  reasons: ['AUTO_RENEWS'],
  safeguards: [],
  countedInScore: true,
});

const detail = (findings: ReturnType<typeof finding>[] = []) => ({
  summary: {
    id: '1',
    title: 'Netflix terms',
    sourceType: 'TEXT',
    score: 7,
    classifierVersion: 'keyword-standin-1',
    rulesetVersion: 'rules-1',
    createdAt: '2026-12-18T00:00:00Z',
  },
  findings,
  explanations: [
    {
      category: 'AUTO_RENEWAL',
      severity: 'HIGH',
      textEn: 'Your plan renews by itself.',
      textUr: 'آپ کا پلان خود بخود تجدید ہوتا ہے۔',
      reviewed: false,
    },
  ],
});

describe('Report', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('shows the title, score, stand-in warning and disclaimer', async () => {
    api.getSaved.mockResolvedValue(detail());
    render(<Report id="1" />);
    expect(await screen.findByText('Netflix terms')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Document Details' })).toBeInTheDocument();
    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuenow', '7');
    expect(screen.getByText('High risk')).toBeInTheDocument();
    expect(screen.getByText(/keyword-standin-1/)).toBeInTheDocument();
    expect(screen.getByText(/not a trained model/)).toBeInTheDocument();
    expect(screen.getByText(/does not give legal advice/)).toBeInTheDocument();
  });

  it('lists every category and marks the ones that were not found as N/A', async () => {
    api.getSaved.mockResolvedValue(detail([finding('AUTO_RENEWAL', 'HIGH', 1)]));
    render(<Report id="1" />);
    const grid = within(await screen.findByRole('region', { name: 'Key Findings' }));
    expect(grid.getAllByRole('listitem')).toHaveLength(6);
    expect(grid.getAllByText('N/A')).toHaveLength(5);
    expect(grid.getByText('Your plan renews by itself.')).toBeInTheDocument();
  });

  it('shows three clauses first and the rest after "View all"', async () => {
    api.getSaved.mockResolvedValue(
      detail([
        finding('AUTO_RENEWAL', 'HIGH', 1),
        finding('PRICE_CHANGES', 'MEDIUM', 2),
        finding('DATA_SHARING', 'LOW', 3),
        finding('LIABILITY', 'LOW', 4),
      ]),
    );
    render(<Report id="1" />);
    const clauses = within(await screen.findByRole('region', { name: 'Highlighted Clauses' }));
    expect(clauses.getAllByRole('listitem')).toHaveLength(3);
    await userEvent.click(clauses.getByRole('button', { name: 'View all (4)' }));
    expect(clauses.getAllByRole('listitem')).toHaveLength(4);
    expect(clauses.getByRole('button', { name: 'Show less' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
  });

  it('does not offer "View all" for three clauses or fewer', async () => {
    api.getSaved.mockResolvedValue(detail([finding('AUTO_RENEWAL', 'HIGH', 1)]));
    render(<Report id="1" />);
    await screen.findByText('Netflix terms');
    expect(screen.queryByRole('button', { name: /View all/ })).toBeNull();
  });

  it('switches to right-to-left Urdu and opens the print dialog', async () => {
    api.getSaved.mockResolvedValue(detail([finding('AUTO_RENEWAL', 'HIGH', 1)]));
    const print = vi.spyOn(window, 'print').mockImplementation(() => {});
    const { container } = render(<Report id="1" />);
    await userEvent.click(await screen.findByRole('button', { name: 'اردو' }));
    expect(container.querySelector('article')).toHaveAttribute('dir', 'rtl');
    expect(screen.getAllByText('آپ کا پلان خود بخود تجدید ہوتا ہے۔').length).toBeGreaterThan(0);
    await userEvent.click(screen.getByRole('button', { name: 'Download Report' }));
    expect(print).toHaveBeenCalled();
    print.mockRestore();
  });

  it('deletes the analysis after confirming, then returns to the library', async () => {
    api.getSaved.mockResolvedValue(detail());
    api.deleteSaved.mockResolvedValue(undefined);
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    render(<Report id="1" />);
    await userEvent.click(await screen.findByRole('button', { name: 'Delete' }));
    expect(api.deleteSaved).toHaveBeenCalledWith('1');
    expect(nav.push).toHaveBeenCalledWith('/library');
  });

  it('keeps the analysis when the confirmation is declined', async () => {
    api.getSaved.mockResolvedValue(detail());
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    render(<Report id="1" />);
    await userEvent.click(await screen.findByRole('button', { name: 'Delete' }));
    expect(api.deleteSaved).not.toHaveBeenCalled();
    expect(nav.push).not.toHaveBeenCalled();
  });

  it('shows an error when the analysis is missing', async () => {
    api.getSaved.mockRejectedValue(new Error('Analysis not found'));
    render(<Report id="9" />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Analysis not found');
  });
});

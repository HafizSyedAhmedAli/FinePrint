import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const api = vi.hoisted(() => ({ getSaved: vi.fn() }));
vi.mock('@/entities/analysis', async (original) => ({ ...(await original()), ...api }));

import { Report } from './report';

const detail = {
  summary: {
    id: '1',
    title: 'Netflix terms',
    sourceType: 'TEXT',
    score: 7,
    classifierVersion: 'keyword-standin-1',
    rulesetVersion: 'rules-1',
    createdAt: '2026-12-18T00:00:00Z',
  },
  findings: [],
  explanations: [],
};

describe('Report', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('shows the title, versions, stand-in warning and disclaimer', async () => {
    api.getSaved.mockResolvedValue(detail);
    render(<Report id="1" />);
    expect(await screen.findByText('Netflix terms')).toBeInTheDocument();
    expect(screen.getByText(/keyword-standin-1/)).toBeInTheDocument();
    expect(screen.getByText(/not a trained model/)).toBeInTheDocument();
    expect(screen.getByText(/does not give legal advice/)).toBeInTheDocument();
  });

  it('switches to right-to-left Urdu and opens the print dialog', async () => {
    api.getSaved.mockResolvedValue(detail);
    const print = vi.spyOn(window, 'print').mockImplementation(() => {});
    const { container } = render(<Report id="1" />);
    await userEvent.click(await screen.findByRole('button', { name: 'اردو' }));
    expect(container.querySelector('article')).toHaveAttribute('dir', 'rtl');
    await userEvent.click(screen.getByRole('button', { name: 'Print or save as PDF' }));
    expect(print).toHaveBeenCalled();
    print.mockRestore();
  });

  it('shows an error when the analysis is missing', async () => {
    api.getSaved.mockRejectedValue(new Error('Analysis not found'));
    render(<Report id="9" />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Analysis not found');
  });
});

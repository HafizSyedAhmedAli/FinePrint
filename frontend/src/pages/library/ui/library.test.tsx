import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const api = vi.hoisted(() => ({
  listSaved: vi.fn(),
  getSaved: vi.fn(),
  deleteSaved: vi.fn(),
  deleteMyData: vi.fn(),
}));
vi.mock('@/entities/analysis', async (original) => ({ ...(await original()), ...api }));

import { Library } from './library';

const item = {
  id: '1',
  title: 'Netflix terms',
  sourceType: 'TEXT',
  score: 7,
  classifierVersion: 'keyword-standin-1',
  rulesetVersion: 'rules-1',
  createdAt: '2026-12-18T00:00:00Z',
};
const onePage = { items: [item], page: 0, size: 10, total: 1 };

describe('Library', () => {
  beforeEach(() => {
    // jsdom has no scrolling
    Element.prototype.scrollIntoView = vi.fn();
    vi.resetAllMocks();
    api.listSaved.mockResolvedValue(onePage);
  });

  it('says when nothing is saved', async () => {
    api.listSaved.mockResolvedValue({ ...onePage, items: [], total: 0 });
    render(<Library />);
    expect(await screen.findByText('You have not saved anything yet.')).toBeInTheDocument();
  });

  it('opens a saved analysis', async () => {
    api.getSaved.mockResolvedValue({ summary: item, findings: [], explanations: [] });
    render(<Library />);
    await userEvent.click(await screen.findByRole('button', { name: 'Open Netflix terms' }));
    expect(await screen.findByRole('meter')).toHaveAttribute('aria-valuenow', '7');
    expect(screen.getByRole('link', { name: 'Analyze Another Document' })).toHaveAttribute(
      'href',
      '/analyze',
    );
  });

  it('deletes only after confirmation', async () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValue(true);
    render(<Library />);
    const button = await screen.findByRole('button', { name: 'Delete Netflix terms' });
    await userEvent.click(button);
    expect(api.deleteSaved).not.toHaveBeenCalled();
    await userEvent.click(button);
    expect(api.deleteSaved).toHaveBeenCalledWith('1');
    confirm.mockRestore();
  });

  it('links to the data export', async () => {
    render(<Library />);
    expect(await screen.findByRole('link', { name: 'Export my data' })).toHaveAttribute(
      'href',
      '/api/v1/me/export',
    );
  });

  it('can delete everything', async () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true);
    render(<Library />);
    await userEvent.click(await screen.findByRole('button', { name: 'Delete all my data' }));
    expect(api.deleteMyData).toHaveBeenCalled();
    confirm.mockRestore();
  });

  it('shows the source, the score and a risk label for each item', async () => {
    api.listSaved.mockResolvedValue({
      ...onePage,
      items: [item, { ...item, id: '2', title: 'Gym contract', sourceType: 'PDF', score: 2 }],
      total: 2,
    });
    render(<Library />);
    const netflix = (await screen.findByText('Netflix terms')).closest('li')!;
    expect(netflix).toHaveTextContent('Pasted text');
    expect(netflix).toHaveTextContent('Score 7/10');
    expect(netflix).toHaveTextContent('High risk');
    const gym = screen.getByText('Gym contract').closest('li')!;
    expect(gym).toHaveTextContent('PDF');
    expect(gym).toHaveTextContent('Low risk');
  });

  it('narrows the list on screen with the search box', async () => {
    api.listSaved.mockResolvedValue({
      ...onePage,
      items: [item, { ...item, id: '2', title: 'Gym contract' }],
      total: 2,
    });
    render(<Library />);
    await screen.findByText('Netflix terms');
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search saved analyses' }), 'gym');
    expect(screen.queryByText('Netflix terms')).not.toBeInTheDocument();
    expect(screen.getByText('Gym contract')).toBeInTheDocument();
    await userEvent.type(screen.getByRole('searchbox'), 'zzz');
    expect(screen.getByText(/matches “gymzzz”/)).toBeInTheDocument();
  });

  it('offers a way to start when nothing is saved', async () => {
    api.listSaved.mockResolvedValue({ ...onePage, items: [], total: 0 });
    render(<Library />);
    expect(await screen.findByRole('link', { name: 'Analyze a document' })).toHaveAttribute(
      'href',
      '/analyze',
    );
  });
});

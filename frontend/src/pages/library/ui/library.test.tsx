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
});

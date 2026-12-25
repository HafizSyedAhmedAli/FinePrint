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

import { ApiError } from '@/shared/api';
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
// The server could not decrypt this one: the title is empty and it is marked unreadable.
const broken = { ...item, id: '9', title: '', readable: false };
const withBroken = { ...onePage, items: [item, broken], total: 2 };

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
  describe('an analysis that cannot be decrypted', () => {
    it('is marked and the other analyses still load', async () => {
      api.listSaved.mockResolvedValue(withBroken);
      render(<Library />);
      expect(await screen.findByText('Netflix terms')).toBeInTheDocument();
      expect(screen.getByText('Can’t be opened')).toBeInTheDocument();
      expect(screen.getByRole('status')).toHaveTextContent(
        '1 saved analysis on this page can’t be opened',
      );
    });

    it('offers only Delete for it, not Open', async () => {
      api.listSaved.mockResolvedValue(withBroken);
      render(<Library />);
      await screen.findByText('Can’t be opened');
      expect(screen.getAllByRole('button', { name: /^Open / })).toHaveLength(1);
      expect(screen.getByRole('button', { name: 'Open Netflix terms' })).toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: /^Delete unreadable analysis from/ }),
      ).toBeInTheDocument();
    });

    it('can be deleted after a plain confirmation', async () => {
      const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true);
      api.listSaved.mockResolvedValue(withBroken);
      render(<Library />);
      await userEvent.click(
        await screen.findByRole('button', { name: /^Delete unreadable analysis from/ }),
      );
      expect(confirm).toHaveBeenCalledWith('Delete this analysis that cannot be opened?');
      expect(api.deleteSaved).toHaveBeenCalledWith('9');
      confirm.mockRestore();
    });

    it('counts every one on the page', async () => {
      api.listSaved.mockResolvedValue({
        ...withBroken,
        items: [item, broken, { ...broken, id: '10' }],
        total: 3,
      });
      render(<Library />);
      await screen.findByText('Netflix terms');
      expect(screen.getByRole('status')).toHaveTextContent(
        '2 saved analyses on this page can’t be opened',
      );
    });

    it('does not stop the search from working', async () => {
      api.listSaved.mockResolvedValue(withBroken);
      render(<Library />);
      await screen.findByText('Can’t be opened');
      await userEvent.type(screen.getByRole('searchbox'), 'netflix');
      expect(screen.getByText('Netflix terms')).toBeInTheDocument();
      expect(screen.queryByText('Can’t be opened')).not.toBeInTheDocument();
      // The notice still says how many are on the page, whatever the search shows.
      expect(screen.getByRole('status')).toBeInTheDocument();
    });

    it('shows no notice when everything is readable, or the server sends no flag', async () => {
      render(<Library />);
      await screen.findByText('Netflix terms');
      expect(screen.queryByRole('status')).not.toBeInTheDocument();
    });

    it('shows the server’s message if a row turns out to be unreadable when opened', async () => {
      api.getSaved.mockRejectedValue(
        new ApiError(409, { detail: 'This saved analysis cannot be opened.' }, null),
      );
      render(<Library />);
      await userEvent.click(await screen.findByRole('button', { name: 'Open Netflix terms' }));
      expect(await screen.findByRole('alert')).toHaveTextContent(
        'This saved analysis cannot be opened.',
      );
    });
  });
});

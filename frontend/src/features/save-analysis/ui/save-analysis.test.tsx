import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const saveAnalysis = vi.fn();
vi.mock('@/entities/analysis', () => ({
  saveAnalysis: (...args: unknown[]) => saveAnalysis(...args),
}));

import { SaveAnalysis } from './save-analysis';

const result = { sourceType: 'TEXT', text: 'the text' } as never;
const save = () => userEvent.click(screen.getByRole('button', { name: 'Save to library' }));

describe('SaveAnalysis', () => {
  beforeEach(() => {
    saveAnalysis.mockReset();
  });

  it('needs a title', async () => {
    render(<SaveAnalysis result={result} />);
    await save();
    expect(screen.getByText('Give it a title first.')).toBeInTheDocument();
    expect(saveAnalysis).not.toHaveBeenCalled();
  });

  it('saves and confirms', async () => {
    saveAnalysis.mockResolvedValue({ id: '1' });
    render(<SaveAnalysis result={result} />);
    await userEvent.type(screen.getByLabelText('Title'), 'Netflix terms');
    await save();
    expect(saveAnalysis).toHaveBeenCalledWith('Netflix terms', 'TEXT', 'the text');
    expect(await screen.findByRole('status')).toHaveTextContent('Saved');
  });

  it('shows the server error', async () => {
    saveAnalysis.mockRejectedValue(new Error('Too long'));
    render(<SaveAnalysis result={result} />);
    await userEvent.type(screen.getByLabelText('Title'), 'x');
    await save();
    expect(await screen.findByText('Too long')).toBeInTheDocument();
  });
});

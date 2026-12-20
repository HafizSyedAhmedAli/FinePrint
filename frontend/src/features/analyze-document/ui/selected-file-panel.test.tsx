import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SelectedFilePanel } from './selected-file-panel';

const props = {
  file: { name: 'terms.pdf', size: 250 * 1024 },
  selectedAt: new Date(2026, 11, 20, 22, 24),
  dragging: false,
  onChooseDifferent: vi.fn(),
  onRemove: vi.fn(),
};

describe('SelectedFilePanel', () => {
  it('shows the file, that it is ready and what the browser knows about it', () => {
    render(<SelectedFilePanel {...props} />);
    expect(screen.getByRole('heading', { name: 'Your Document' })).toBeInTheDocument();
    expect(screen.getByText('terms.pdf')).toBeInTheDocument();
    expect(screen.getByText('File Ready')).toBeInTheDocument();
    expect(screen.getByText('250 KB')).toBeInTheDocument();
    expect(screen.getByText('PDF', { selector: 'dd' })).toBeInTheDocument();
    expect(screen.getByText('Document ready for analysis!')).toBeInTheDocument();
  });

  it('does not claim a page count or an upload that has not happened', () => {
    render(<SelectedFilePanel {...props} />);
    expect(screen.queryByText('Pages')).not.toBeInTheDocument();
    expect(screen.queryByText(/uploaded/i)).not.toBeInTheDocument();
  });

  it('offers to choose a different file or remove it', async () => {
    const onChooseDifferent = vi.fn();
    const onRemove = vi.fn();
    render(
      <SelectedFilePanel {...props} onChooseDifferent={onChooseDifferent} onRemove={onRemove} />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Choose Different File' }));
    await userEvent.click(screen.getByRole('button', { name: 'Remove file' }));
    expect(onChooseDifferent).toHaveBeenCalledOnce();
    expect(onRemove).toHaveBeenCalledOnce();
  });
});

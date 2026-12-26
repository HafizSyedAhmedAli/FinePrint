import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LoadingScreen } from './loading-screen';

describe('LoadingScreen', () => {
  it('announces itself as a status with the title and what is happening', () => {
    render(<LoadingScreen message="Loading your library…" />);
    const status = screen.getByRole('status');
    expect(status).toHaveTextContent('Loading…');
    expect(status).toHaveTextContent('Loading your library…');
  });

  it('shows the brand on a whole page, but not inside a panel', () => {
    const { unmount } = render(<LoadingScreen message="x" variant="screen" />);
    expect(screen.getByText('Print')).toBeInTheDocument();
    unmount();
    render(<LoadingScreen message="x" variant="inline" />);
    expect(screen.queryByText('Print')).not.toBeInTheDocument();
  });

  it('puts the overlay on the page itself, not inside the panel that started it', () => {
    const { container } = render(
      <form style={{ backdropFilter: 'blur(4px)' }}>
        <LoadingScreen message="Analyzing" variant="overlay" />
      </form>,
    );
    const status = screen.getByRole('status');
    expect(container).not.toContainElement(status);
    expect(document.body).toContainElement(status);
  });

  it('never claims a percentage, because the wait is not known', () => {
    render(<LoadingScreen message="x" />);
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
    expect(screen.queryByText(/\d+\s?%/)).not.toBeInTheDocument();
  });

  it('keeps the moving bar and dots out of the accessibility tree', () => {
    const { container } = render(<LoadingScreen message="x" />);
    const decorative = container.querySelectorAll('[aria-hidden="true"]');
    expect(decorative.length).toBeGreaterThanOrEqual(3);
  });

  describe('with a delay', () => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    it('shows nothing at first, so a quick wait does not flash a screen', () => {
      render(<LoadingScreen message="Analyzing" variant="overlay" delayMs={300} />);
      expect(screen.queryByRole('status')).not.toBeInTheDocument();
      act(() => void vi.advanceTimersByTime(299));
      expect(screen.queryByRole('status')).not.toBeInTheDocument();
      act(() => void vi.advanceTimersByTime(2));
      expect(screen.getByRole('status')).toHaveTextContent('Analyzing');
    });

    it('never shows if it is removed before the delay ends', () => {
      const { unmount } = render(<LoadingScreen message="x" delayMs={300} />);
      unmount();
      act(() => void vi.advanceTimersByTime(1000));
      expect(screen.queryByRole('status')).not.toBeInTheDocument();
    });
  });
});

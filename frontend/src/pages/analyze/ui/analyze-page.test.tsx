import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn() }) }));
vi.mock('@/entities/session', () => ({
  RequireAuth: ({ children }: { children: React.ReactNode }) => children,
  useSession: () => ({ id: '1', email: 'a@b.com', role: 'USER' }),
  logout: vi.fn(),
}));

import { AnalyzePage } from './analyze-page';

describe('AnalyzePage', () => {
  it('shows who is signed in and a sign-out button', () => {
    render(<AnalyzePage />);
    expect(screen.getByText('a@b.com')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeInTheDocument();
  });

  it('has the page heading and the way back home', () => {
    render(<AnalyzePage />);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Analyze a Document' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to Home' })).toHaveAttribute('href', '/');
  });

  it('keeps the library reachable and the not-legal-advice line visible', () => {
    render(<AnalyzePage />);
    expect(screen.getByRole('link', { name: 'Your library' })).toHaveAttribute('href', '/library');
    expect(screen.getByText(/not legal advice/i)).toBeInTheDocument();
  });

  it('makes no speed promise that has not been measured', () => {
    render(<AnalyzePage />);
    expect(screen.queryByText(/in seconds/i)).not.toBeInTheDocument();
  });

  it('describes privacy without claiming the data stays on the device', () => {
    render(<AnalyzePage />);
    expect(screen.getByText('Privacy Matters')).toBeInTheDocument();
    expect(screen.getByText(/not stored unless you choose to save/)).toBeInTheDocument();
    expect(screen.queryByText(/stays on your device/i)).not.toBeInTheDocument();
    expect(screen.queryByText('Analyze Another Document')).not.toBeInTheDocument();
  });
});

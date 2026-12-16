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
});

import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn() }) }));

import { RegisterPage } from './register-page';

describe('RegisterPage', () => {
  it('shows the form and a link to sign in', () => {
    render(<RegisterPage />);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Create your account' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login');
  });

  it('tells the visitor the password rule up front', () => {
    render(<RegisterPage />);
    expect(screen.getByText('At least 10 characters.')).toBeInTheDocument();
  });

  it('shares the same frame as sign in, with a way back home', () => {
    render(<RegisterPage />);
    expect(screen.getByRole('link', { name: 'Back to Home' })).toHaveAttribute('href', '/');
    expect(screen.getByText('Privacy First')).toBeInTheDocument();
  });
});

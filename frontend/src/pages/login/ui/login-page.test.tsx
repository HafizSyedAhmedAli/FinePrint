import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn() }) }));

import { LoginPage } from './login-page';

describe('LoginPage', () => {
  it('shows the form and a link to registration', () => {
    render(<LoginPage />);
    expect(screen.getByRole('heading', { level: 1, name: 'Sign in' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Create an account' })).toHaveAttribute(
      'href',
      '/register',
    );
  });

  it('welcomes the visitor back and lists the three promises', () => {
    render(<LoginPage />);
    expect(screen.getByText('Welcome Back to', { exact: false })).toBeInTheDocument();
    for (const t of ['Privacy First', 'Understand Better', 'Be Safer']) {
      expect(screen.getByText(t)).toBeInTheDocument();
    }
  });

  it('links back to the home page and keeps the not-legal-advice line', () => {
    render(<LoginPage />);
    expect(screen.getByRole('link', { name: 'Back to Home' })).toHaveAttribute('href', '/');
    expect(screen.getByText(/not legal advice/i)).toBeInTheDocument();
  });

  it('offers only sign-in methods the backend supports', () => {
    render(<LoginPage />);
    expect(screen.queryByText(/google/i)).not.toBeInTheDocument();
  });
});

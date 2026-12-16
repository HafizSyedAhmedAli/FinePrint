import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/shared/api';

const replace = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace }) }));

const login = vi.fn();
vi.mock('@/entities/session', () => ({ login: (c: unknown) => login(c) }));

import { LoginForm } from './login-form';

beforeEach(() => {
  replace.mockReset();
  login.mockReset();
});

async function fill(email: string, password: string) {
  const user = userEvent.setup();
  if (email) await user.type(screen.getByLabelText('Email'), email);
  if (password) await user.type(screen.getByLabelText('Password'), password);
  await user.click(screen.getByRole('button', { name: 'Sign in' }));
}

describe('LoginForm', () => {
  it('shows field errors and does not call the API when the input is invalid', async () => {
    render(<LoginForm />);
    await fill('', '');
    expect(screen.getByText('Enter a valid email address')).toBeInTheDocument();
    expect(screen.getByText('Enter your password')).toBeInTheDocument();
    expect(login).not.toHaveBeenCalled();
  });

  it('signs in and goes to the analyze page by default', async () => {
    login.mockResolvedValue({ id: '1', email: 'a@b.com', role: 'USER' });
    render(<LoginForm />);
    await fill('a@b.com', 'secret-pass-1');
    expect(login).toHaveBeenCalledWith({ email: 'a@b.com', password: 'secret-pass-1' });
    expect(replace).toHaveBeenCalledWith('/analyze');
  });

  it('returns to the page the visitor came from', async () => {
    login.mockResolvedValue({});
    render(<LoginForm next="/library" />);
    await fill('a@b.com', 'secret-pass-1');
    expect(replace).toHaveBeenCalledWith('/library');
  });

  it('ignores an external redirect target', async () => {
    login.mockResolvedValue({});
    render(<LoginForm next="https://evil.com" />);
    await fill('a@b.com', 'secret-pass-1');
    expect(replace).toHaveBeenCalledWith('/analyze');
  });

  it('shows the server message and re-enables the button after a failed login', async () => {
    login.mockRejectedValue(new ApiError(401, null, null));
    render(<LoginForm />);
    await fill('a@b.com', 'wrong-password');
    expect(await screen.findByRole('alert')).toHaveTextContent('Incorrect email or password.');
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeEnabled();
    expect(replace).not.toHaveBeenCalled();
  });
});

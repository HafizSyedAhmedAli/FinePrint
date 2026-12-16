import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/shared/api';

const replace = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace }) }));

const register = vi.fn();
const login = vi.fn();
vi.mock('@/entities/session', () => ({
  register: (c: unknown) => register(c),
  login: (c: unknown) => login(c),
}));

import { RegisterForm } from './register-form';

beforeEach(() => {
  replace.mockReset();
  register.mockReset();
  login.mockReset();
});

async function fill(email: string, password: string, confirm: string) {
  const user = userEvent.setup();
  if (email) await user.type(screen.getByLabelText('Email'), email);
  if (password) await user.type(screen.getByLabelText('Password'), password);
  if (confirm) await user.type(screen.getByLabelText('Confirm password'), confirm);
  await user.click(screen.getByRole('button', { name: 'Create account' }));
}

describe('RegisterForm', () => {
  it('blocks submission when the input is invalid', async () => {
    render(<RegisterForm />);
    await fill('bad', 'short', 'short');
    expect(screen.getByText('Enter a valid email address')).toBeInTheDocument();
    expect(screen.getByText(/at least 10/)).toBeInTheDocument();
    expect(register).not.toHaveBeenCalled();
  });

  it('registers, signs in and goes to the analyze page', async () => {
    register.mockResolvedValue({});
    login.mockResolvedValue({});
    render(<RegisterForm />);
    await fill('a@b.com', 'correct-horse-battery', 'correct-horse-battery');
    const body = { email: 'a@b.com', password: 'correct-horse-battery' };
    expect(register).toHaveBeenCalledWith(body);
    expect(login).toHaveBeenCalledWith(body);
    expect(replace).toHaveBeenCalledWith('/analyze');
  });

  it('shows a message when the email is already registered', async () => {
    register.mockRejectedValue(new ApiError(409, null, null));
    render(<RegisterForm />);
    await fill('a@b.com', 'correct-horse-battery', 'correct-horse-battery');
    expect(await screen.findByRole('alert')).toHaveTextContent('already exists');
    expect(login).not.toHaveBeenCalled();
    expect(replace).not.toHaveBeenCalled();
  });
});

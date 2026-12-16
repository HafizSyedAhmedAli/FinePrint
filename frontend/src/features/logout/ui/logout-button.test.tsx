import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const replace = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace }) }));

const logout = vi.fn();
vi.mock('@/entities/session', () => ({ logout: () => logout() }));

import { LogoutButton } from './logout-button';

beforeEach(() => {
  replace.mockReset();
  logout.mockReset();
});

describe('LogoutButton', () => {
  it('signs out and goes to the login page', async () => {
    logout.mockResolvedValue(undefined);
    render(<LogoutButton />);
    await userEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(logout).toHaveBeenCalledOnce();
    expect(replace).toHaveBeenCalledWith('/login');
  });

  it('still leaves when the logout call fails', async () => {
    logout.mockRejectedValue(new Error('network'));
    render(<LogoutButton />);
    await userEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    await vi.waitFor(() => expect(replace).toHaveBeenCalledWith('/login'));
  });
});

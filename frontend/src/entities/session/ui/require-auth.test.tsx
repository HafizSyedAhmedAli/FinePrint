import { render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const replace = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace }),
  usePathname: () => '/analyze',
}));

const loadSession = vi.fn();
vi.mock('../api/session-api', () => ({ loadSession: () => loadSession() }));

import { RequireAuth, useSession } from './require-auth';

function Who() {
  return <p>hello {useSession().email}</p>;
}

beforeEach(() => {
  replace.mockReset();
  loadSession.mockReset();
});

describe('useSession', () => {
  it('throws when used outside RequireAuth', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Who />)).toThrow(/inside <RequireAuth>/);
    quiet.mockRestore();
  });
});

describe('RequireAuth', () => {
  it('shows a loading state first', () => {
    loadSession.mockReturnValue(new Promise(() => {}));
    render(
      <RequireAuth>
        <p>secret</p>
      </RequireAuth>,
    );
    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.queryByText('secret')).not.toBeInTheDocument();
  });

  it('renders the children with the user when signed in', async () => {
    loadSession.mockResolvedValue({ id: '1', email: 'a@b.com', role: 'USER' });
    render(
      <RequireAuth>
        <Who />
      </RequireAuth>,
    );
    expect(await screen.findByText('hello a@b.com')).toBeInTheDocument();
    expect(replace).not.toHaveBeenCalled();
  });

  it('sends signed-out visitors to the login page and remembers where they were', async () => {
    loadSession.mockResolvedValue(null);
    render(
      <RequireAuth>
        <p>secret</p>
      </RequireAuth>,
    );
    await waitFor(() => expect(replace).toHaveBeenCalledWith('/login?next=%2Fanalyze'));
    expect(screen.queryByText('secret')).not.toBeInTheDocument();
  });

  it('shows an error, not a redirect, when the server cannot be reached', async () => {
    loadSession.mockRejectedValue(new Error('network'));
    render(
      <RequireAuth>
        <p>secret</p>
      </RequireAuth>,
    );
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(replace).not.toHaveBeenCalled();
  });
});

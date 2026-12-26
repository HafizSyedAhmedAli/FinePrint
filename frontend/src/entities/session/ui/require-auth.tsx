'use client';

import { usePathname, useRouter } from 'next/navigation';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { routes } from '@/shared/config';
import { LoadingScreen } from '@/shared/ui';
import { loadSession } from '../api/session-api';
import type { User } from '../model/types';

type State =
  | { status: 'loading' }
  | { status: 'ready'; user: User }
  | { status: 'anonymous' }
  | { status: 'error' };

type Props = { children: ReactNode };

const SessionContext = createContext<User | null>(null);

/** The signed-in user. Only works below <RequireAuth>, which renders nothing until there is one. */
export function useSession(): User {
  const user = useContext(SessionContext);
  if (!user) throw new Error('useSession must be used inside <RequireAuth>');
  return user;
}

/**
 * Route guard. The cookies are httpOnly, so the browser cannot tell whether they are valid;
 * the only reliable check is asking the backend. Signed-out visitors are sent to /login and
 * brought back here afterwards. The backend still enforces access on every API call.
 */
export function RequireAuth({ children }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [state, setState] = useState<State>({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;
    loadSession()
      .then((user) => {
        if (cancelled) return;
        setState(user ? { status: 'ready', user } : { status: 'anonymous' });
      })
      .catch(() => {
        if (!cancelled) setState({ status: 'error' });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (state.status === 'anonymous') {
      router.replace(`${routes.login}?next=${encodeURIComponent(pathname ?? routes.home)}`);
    }
  }, [state.status, router, pathname]);

  if (state.status === 'ready') {
    return <SessionContext.Provider value={state.user}>{children}</SessionContext.Provider>;
  }
  if (state.status === 'error') {
    return (
      <p role="alert" className="p-8 text-center">
        We could not reach the server. Please refresh the page.
      </p>
    );
  }
  return <LoadingScreen message="Checking your session…" />;
}

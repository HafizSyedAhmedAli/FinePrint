'use client';

import { useSession } from '@/entities/session';
import { LogoutButton } from '@/features/logout';

export function SignedInHeader() {
  const user = useSession();
  return (
    <header className="flex items-center justify-between gap-4">
      <p>
        Signed in as <strong>{user.email}</strong>
      </p>
      <LogoutButton />
    </header>
  );
}

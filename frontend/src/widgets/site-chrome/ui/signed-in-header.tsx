'use client';

import { useSession } from '@/entities/session';
import { LogoutButton } from '@/features/logout';

/** Who is signed in, and the way out. Sits in the page header. */
export function SignedInHeader() {
  const user = useSession();
  return (
    <div className="flex items-center gap-3">
      <p className="hidden max-w-48 truncate text-sm text-white/75 lg:block">
        Signed in as <strong className="font-semibold text-white">{user.email}</strong>
      </p>
      <LogoutButton />
    </div>
  );
}

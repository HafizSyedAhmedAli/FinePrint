'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { logout } from '@/entities/session';
import { routes } from '@/shared/config';
import { Button } from '@/shared/ui';

export function LogoutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function onClick() {
    setPending(true);
    try {
      await logout();
    } catch {
      // The person asked to leave, so carry on; the next page load re-checks the session anyway.
    }
    router.replace(routes.login);
  }

  return (
    <Button type="button" variant="outline" onClick={onClick} disabled={pending}>
      Sign out
    </Button>
  );
}

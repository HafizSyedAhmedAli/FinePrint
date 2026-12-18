'use client';

import { RequireAuth } from '@/entities/session';
import { Report } from './report';

export function ReportPage({ id }: { id: string }) {
  return (
    <RequireAuth>
      <Report id={id} />
    </RequireAuth>
  );
}

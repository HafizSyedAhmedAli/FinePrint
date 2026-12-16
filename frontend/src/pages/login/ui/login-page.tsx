import Link from 'next/link';
import { LoginForm } from '@/features/login';
import { routes } from '@/shared/config';

type Props = { next?: string | null };

export function LoginPage({ next }: Props) {
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-6 p-8">
      <h1 className="text-3xl font-bold">Sign in</h1>
      <LoginForm next={next} />
      <p className="text-sm">
        New to FinePrint?{' '}
        <Link href={routes.register} className="underline">
          Create an account
        </Link>
      </p>
    </main>
  );
}

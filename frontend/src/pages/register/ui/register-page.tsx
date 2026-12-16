import Link from 'next/link';
import { RegisterForm } from '@/features/register';
import { routes } from '@/shared/config';

export function RegisterPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-6 p-8">
      <h1 className="text-3xl font-bold">Create your account</h1>
      <RegisterForm />
      <p className="text-sm">
        Already have an account?{' '}
        <Link href={routes.login} className="underline">
          Sign in
        </Link>
      </p>
    </main>
  );
}

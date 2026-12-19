import Link from 'next/link';
import { RegisterForm } from '@/features/register';
import { routes } from '@/shared/config';
import { LogoIcon } from '@/shared/ui';
import { AuthShell, CardBadge } from '@/widgets/site-chrome';

export function RegisterPage() {
  return (
    <AuthShell
      headline="Join"
      tagline="Save your analyses, manage your data and understand contracts with confidence."
    >
      <CardBadge>
        <LogoIcon />
      </CardBadge>
      <h1 className="mt-3 text-center text-4xl font-bold">Create your account</h1>
      <p className="mt-1 text-center text-white/80">Sign up to save and manage your analyses</p>
      <div className="mt-7">
        <RegisterForm />
      </div>
      <p className="mt-7 text-center text-white/90">
        Already have an account?{' '}
        <Link href={routes.login} className="font-semibold text-[#34f5b4] hover:underline">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}

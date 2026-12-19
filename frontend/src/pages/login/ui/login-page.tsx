import Link from 'next/link';
import { LoginForm } from '@/features/login';
import { routes } from '@/shared/config';
import { LogoIcon } from '@/shared/ui';
import { AuthShell, CardBadge } from '@/widgets/site-chrome';

type Props = { next?: string | null };

export function LoginPage({ next }: Props) {
  return (
    <AuthShell
      headline="Welcome Back to"
      tagline="Continue analyzing contracts and make informed decisions with confidence."
    >
      <CardBadge>
        <LogoIcon />
      </CardBadge>
      <h1 className="mt-3 text-center text-4xl font-bold">Sign in</h1>
      <p className="mt-1 text-center text-white/80">Access your account to continue</p>
      <div className="mt-7">
        <LoginForm next={next} />
      </div>
      <p className="mt-7 text-center text-white/90">
        New to FinePrint?{' '}
        <Link href={routes.register} className="font-semibold text-[#34f5b4] hover:underline">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}

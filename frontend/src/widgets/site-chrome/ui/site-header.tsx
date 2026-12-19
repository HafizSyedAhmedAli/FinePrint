import Link from 'next/link';
import { routes } from '@/shared/config';
import { HomeFilled } from '@/shared/ui';
import { Logo } from './logo';

type Variant = 'home' | 'auth';

const HOME_NAV = [
  { href: '#top', label: 'Home', current: true },
  { href: '#how-it-works', label: 'How it works' },
  { href: '#features', label: 'Features' },
  { href: '#faq', label: 'FAQ' },
  { href: '#privacy', label: 'Privacy' },
];

// On the sign-in pages the links lead back to the sections of the home page.
const AUTH_NAV = [
  { href: '/#features', label: 'Product' },
  { href: '/#how-it-works', label: 'How it works' },
  { href: '/#privacy', label: 'Privacy' },
  { href: '/#faq', label: 'FAQ' },
];

const link =
  'rounded-full px-4 py-1.5 text-white/80 transition-colors hover:text-[#34f5b4] aria-[current=page]:bg-[#34f5b4]/20 aria-[current=page]:text-[#34f5b4] aria-[current=page]:shadow-[inset_0_0_0_1px_rgb(52_245_180/0.4)]';

export function SiteHeader({ variant = 'home' }: { variant?: Variant }) {
  const nav = variant === 'home' ? HOME_NAV : AUTH_NAV;
  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-[#031511]/70 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5">
        <Link href={routes.home} aria-label="FinePrint home">
          <Logo />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-1 text-sm md:flex">
          {nav.map((item) => (
            <a
              key={item.label}
              href={item.href}
              aria-current={'current' in item && item.current ? 'page' : undefined}
              className={link}
            >
              {item.label}
            </a>
          ))}
        </nav>
        {variant === 'home' ? (
          <div className="flex items-center gap-4">
            <Link
              href={routes.login}
              className="hidden text-sm text-white/70 transition-colors hover:text-white sm:block"
            >
              Log in
            </Link>
            <Link href={routes.analyze} className="fp-btn fp-btn-primary px-5 py-2.5 text-sm">
              Analyze a Contract{' '}
              <span className="fp-arrow" aria-hidden="true">
                →
              </span>
            </Link>
          </div>
        ) : (
          <Link
            href={routes.home}
            className="fp-btn border border-[#34f5b4]/60 bg-[#34f5b4]/10 px-4 py-2 text-sm text-[#34f5b4] hover:-translate-y-0.5 hover:bg-[#34f5b4]/20"
          >
            <HomeFilled className="size-5" />
            Back to Home
          </Link>
        )}
      </div>
    </header>
  );
}

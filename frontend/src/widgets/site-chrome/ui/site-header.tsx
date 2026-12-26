import Link from 'next/link';
import { routes } from '@/shared/config';
import { ChevronDown, HomeFilled } from '@/shared/ui';
import type { ReactNode } from 'react';
import { Logo } from '@/shared/ui';

type Variant = 'home' | 'auth' | 'app';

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

// Signed-in pages: the Product menu holds the app's own pages.
const APP_PRODUCT = [
  { href: routes.analyze, label: 'Analyze a document' },
  { href: routes.library, label: 'Your library' },
  { href: '/#features', label: 'What we check' },
];

function ProductMenu() {
  return (
    <div className="group relative">
      <button
        type="button"
        aria-haspopup="menu"
        className={`${link} inline-flex items-center gap-1.5 text-white`}
      >
        Product{' '}
        <ChevronDown className="size-4 transition-transform group-focus-within:rotate-180 group-hover:rotate-180" />
      </button>
      {/* The wrapper has padding instead of a margin, so there is no gap for the pointer to fall into. */}
      <div className="invisible absolute top-full left-0 z-40 w-56 pt-2 opacity-0 transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
        <ul
          role="menu"
          className="rounded-xl bg-[#04201a]/95 p-1.5 shadow-xl ring-1 ring-[#34f5b4]/30 backdrop-blur"
        >
          {APP_PRODUCT.map((item) => (
            <li key={item.label} role="none">
              <Link
                role="menuitem"
                href={item.href}
                className="block rounded-lg px-3 py-2 text-sm text-white/85 hover:bg-[#34f5b4]/15 hover:text-[#34f5b4]"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

type Props = {
  variant?: Variant;
  /** Extra controls on the right, such as who is signed in. */
  trailing?: ReactNode;
};

export function SiteHeader({ variant = 'home', trailing }: Props) {
  const nav = variant === 'home' ? HOME_NAV : variant === 'auth' ? AUTH_NAV : AUTH_NAV.slice(1);
  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-[#031511]/70 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5">
        <Link href={routes.home} aria-label="FinePrint home">
          <Logo />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-1 text-sm md:flex">
          {variant === 'app' ? <ProductMenu /> : null}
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
          <div className="flex items-center gap-3">
            {trailing}
            <Link
              href={routes.home}
              className="fp-btn border border-[#34f5b4]/60 bg-[#34f5b4]/10 px-4 py-2 text-sm whitespace-nowrap text-[#34f5b4] hover:-translate-y-0.5 hover:bg-[#34f5b4]/20"
            >
              <HomeFilled className="size-5" />
              <span className="sr-only sm:not-sr-only">Back to Home</span>
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}

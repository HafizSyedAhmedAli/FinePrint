import Link from 'next/link';
import { routes } from '@/shared/config';
import { LogoIcon } from './icons';

const NAV = [
  { href: '#top', label: 'Home', current: true },
  { href: '#how-it-works', label: 'How it works' },
  { href: '#features', label: 'Features' },
  { href: '#faq', label: 'FAQ' },
  { href: '#privacy', label: 'Privacy' },
];

export function Logo() {
  return (
    <span className="flex items-center gap-2.5 text-[1.7rem] font-bold tracking-tight">
      <LogoIcon className="size-10 text-[#34f5b4] drop-shadow-[0_0_10px_rgb(52_245_180/0.6)]" />
      <span>
        Fine<span className="fp-grad-text">Print</span>
      </span>
    </span>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-[#031511]/70 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5">
        <Link href={routes.home} aria-label="FinePrint home">
          <Logo />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-1 text-sm md:flex">
          {NAV.map((item) => (
            <a
              key={item.label}
              href={item.href}
              aria-current={item.current ? 'page' : undefined}
              className="rounded-full px-4 py-1.5 text-white/80 transition-colors hover:text-[#34f5b4] aria-[current=page]:bg-[#34f5b4]/20 aria-[current=page]:text-[#34f5b4] aria-[current=page]:shadow-[inset_0_0_0_1px_rgb(52_245_180/0.4)]"
            >
              {item.label}
            </a>
          ))}
        </nav>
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
      </div>
    </header>
  );
}

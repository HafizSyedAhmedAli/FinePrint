import Link from 'next/link';
import { routes } from '@/shared/config';
import { Github } from './icons';
import { Logo } from './site-header';

const LINKS = [
  { href: '#top', label: 'Home' },
  { href: '#how-it-works', label: 'How it works' },
  { href: '#privacy', label: 'Privacy' },
  { href: '#faq', label: 'FAQ' },
];

export function SiteFooter() {
  return (
    <footer className="mx-auto mt-8 max-w-6xl border-t border-white/10 px-5 py-8">
      <div className="flex flex-wrap items-center justify-between gap-6">
        <Link href={routes.home} aria-label="FinePrint home">
          <Logo />
        </Link>
        <nav aria-label="Footer" className="flex gap-9 text-sm text-white/80">
          {LINKS.map((l) => (
            <a key={l.label} href={l.href} className="transition-colors hover:text-[#34f5b4]">
              {l.label}
            </a>
          ))}
        </nav>
        <a
          href="https://github.com/HafizSyedAhmedAli/FinePrint"
          aria-label="FinePrint on GitHub"
          className="grid size-10 place-items-center rounded-full text-white/80 ring-1 ring-white/15 transition hover:text-[#34f5b4] hover:ring-[#34f5b4]/60"
        >
          <Github className="size-5" />
        </a>
      </div>
      <p className="mt-8 border-t border-white/10 pt-5 text-center text-xs text-white/60">
        © 2026 FinePrint. FinePrint is a consumer-awareness tool and does not give legal advice.
      </p>
    </footer>
  );
}

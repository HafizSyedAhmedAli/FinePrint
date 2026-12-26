import Link from 'next/link';
import { routes } from '@/shared/config';
import { Github } from '@/shared/ui';
import { Logo } from '@/shared/ui';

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

/** Slim footer for the sign-in pages. */
export function SlimFooter() {
  return (
    <footer className="border-t border-white/[0.08] bg-[#02100d]/60">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-4 text-sm text-white/70">
        <Link href={routes.home} aria-label="FinePrint home">
          <Logo size="sm" />
        </Link>
        <p className="text-center text-xs sm:text-sm">
          © 2026 FinePrint. Consumer awareness tool — not legal advice.
        </p>
        <nav aria-label="Footer" className="flex items-center gap-4">
          <Link href="/#privacy" className="transition-colors hover:text-[#34f5b4]">
            Privacy
          </Link>
          <span aria-hidden="true" className="h-4 w-px bg-white/20" />
          <Link href="/#faq" className="transition-colors hover:text-[#34f5b4]">
            FAQ
          </Link>
        </nav>
      </div>
    </footer>
  );
}

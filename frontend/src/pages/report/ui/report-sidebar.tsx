import Link from 'next/link';
import { routes } from '@/shared/config';
import { ShieldCheck } from '@/shared/ui';
import { ChartIcon, HelpIcon, LibraryIcon } from './report-icons';

const NAV = [
  { href: routes.library, label: 'My Library', icon: LibraryIcon, current: true },
  { href: routes.analyze, label: 'New Analysis', icon: ChartIcon, current: false },
  { href: '/#faq', label: 'Help', icon: HelpIcon, current: false },
];

/** Side navigation for the signed-in pages. On small screens it becomes a row of links. */
export function ReportSidebar() {
  return (
    <aside className="flex flex-col gap-6 print:hidden">
      <nav aria-label="Library" className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:pb-0">
        {NAV.map(({ href, label, icon: Icon, current }) => (
          <Link
            key={label}
            href={href}
            aria-current={current ? 'page' : undefined}
            className="flex items-center gap-3 rounded-xl px-4 py-3 whitespace-nowrap text-white/85 transition-colors hover:bg-[#34f5b4]/10 hover:text-[#34f5b4] aria-[current=page]:bg-[#34f5b4]/15 aria-[current=page]:font-semibold aria-[current=page]:text-white aria-[current=page]:shadow-[inset_0_0_0_1px_rgb(52_245_180/0.4)]"
          >
            <Icon className="size-6 shrink-0 text-[#34f5b4]" />
            {label}
          </Link>
        ))}
      </nav>

      <div className="fp-glass hidden rounded-2xl p-5 text-center lg:block">
        <ShieldCheck className="mx-auto size-10 text-[#34f5b4]" />
        <p className="mt-3 font-bold">
          Your Privacy
          <br />
          Our Priority
        </p>
        <p className="mt-2 text-sm text-white/75">Documents are not stored by default.</p>
        <Link
          href="/#privacy"
          className="mt-3 inline-block text-sm font-medium text-[#34f5b4] hover:underline"
        >
          Learn more →
        </Link>
      </div>
    </aside>
  );
}

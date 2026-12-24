import Link from 'next/link';
import { routes } from '@/shared/config';
import { Grid, Plus, ShieldCheck } from '@/shared/ui';

const item =
  'flex items-center gap-3 rounded-xl px-4 py-3 text-white/80 transition-colors hover:bg-white/5 hover:text-white aria-[current=page]:bg-[#34f5b4]/15 aria-[current=page]:text-white aria-[current=page]:shadow-[inset_0_0_0_1px_rgb(52_245_180/0.35)]';

/** Only links to pages that exist. */
export function LibrarySidebar() {
  return (
    <aside className="flex flex-col gap-6 lg:w-60 lg:shrink-0">
      <nav aria-label="Library" className="flex gap-2 lg:flex-col">
        <Link href={routes.library} aria-current="page" className={item}>
          <Grid className="size-6 text-[#34f5b4]" /> My Library
        </Link>
        <Link href={routes.analyze} className={item}>
          <Plus className="size-6 text-[#34f5b4]" /> New Analysis
        </Link>
      </nav>
      <div className="fp-glass hidden rounded-2xl p-5 text-center lg:block">
        <ShieldCheck className="mx-auto size-12 text-[#34f5b4]" />
        <p className="mt-3 text-lg leading-snug font-bold">Your Privacy Our Priority</p>
        <p className="mt-2 text-sm text-white/75">Documents are not stored by default.</p>
        <Link href="/#privacy" className="mt-3 inline-block font-medium text-[#34f5b4] underline">
          Learn more →
        </Link>
      </div>
    </aside>
  );
}

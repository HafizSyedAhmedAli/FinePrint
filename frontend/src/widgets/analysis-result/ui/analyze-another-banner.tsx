import Link from 'next/link';
import { Bolt, ShieldCheck } from '@/shared/ui';

type Props = { onClick?: () => void; href?: string };

/** Either a button (start over on this page) or a link (go to the analyze page). */
export function AnalyzeAnotherBanner({ onClick, href }: Props) {
  const button = 'fp-btn fp-btn-primary px-8 py-4 text-lg';
  const label = (
    <>
      <Bolt className="size-5" /> Analyze Another Document
    </>
  );
  return (
    <section
      aria-label="Analyze another document"
      className="fp-glass fp-glow mt-8 flex flex-wrap items-center justify-between gap-6 rounded-3xl p-6 sm:p-8"
    >
      <div className="flex items-center gap-5">
        <ShieldCheck className="size-14 shrink-0 text-[#34f5b4]" />
        <div>
          <p className="text-3xl font-extrabold">Be Informed. Stay Safe.</p>
          <p className="text-white/80">Check your next contract with FinePrint.</p>
        </div>
      </div>
      {href ? (
        <Link href={href} className={button}>
          {label}
        </Link>
      ) : (
        <button type="button" onClick={onClick} className={button}>
          {label}
        </button>
      )}
    </section>
  );
}

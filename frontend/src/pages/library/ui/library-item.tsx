import { Eye, Info, ShieldCheck, Trash } from '@/shared/ui';
import {
  getScoreLabel,
  isUnreadable,
  type SavedSummary,
  type ScoreLabel,
} from '@/entities/analysis';

const PILL: Record<ScoreLabel, string> = {
  'Low risk': 'text-emerald-300 ring-emerald-400/40',
  'Medium risk': 'text-orange-300 ring-orange-400/40',
  'High risk': 'text-red-300 ring-red-400/40',
};

const DATE = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' });

type Props = { item: SavedSummary; onOpen: () => void; onDelete: () => void };

/** Shown for a row the server could not decrypt. It cannot be opened, but it can be deleted. */
function UnreadableItem({ item, onDelete }: Omit<Props, 'onOpen'>) {
  const isPdf = item.sourceType === 'PDF';
  const when = DATE.format(new Date(item.createdAt));
  return (
    <li className="fp-glass flex flex-wrap items-center gap-5 rounded-2xl p-5 ring-1 ring-amber-400/30">
      <span
        aria-hidden="true"
        className="grid size-16 shrink-0 place-items-center rounded-xl bg-white/10 text-sm font-extrabold text-white/60"
      >
        {isPdf ? 'PDF' : 'TXT'}
      </span>
      <div className="min-w-0 flex-1 basis-56 border-white/15 sm:border-s sm:ps-5">
        <p className="text-xl font-bold text-white/80">Can’t be opened</p>
        <p className="mt-1 text-sm text-white/70">
          {when} · {isPdf ? 'PDF' : 'Pasted text'}
        </p>
        <p className="mt-2 flex items-start gap-2 text-sm text-amber-200">
          <Info className="mt-0.5 size-4 shrink-0" />
          Saved with a different encryption key, or the data is damaged. You can delete it.
        </p>
      </div>
      <button
        type="button"
        aria-label={`Delete unreadable analysis from ${when}`}
        onClick={onDelete}
        className="fp-btn border border-red-400/60 bg-red-500/5 px-5 py-2.5 text-red-300 hover:bg-red-500/15"
      >
        <Trash className="size-5" /> Delete
      </button>
    </li>
  );
}

export function LibraryItem({ item, onOpen, onDelete }: Props) {
  if (isUnreadable(item)) return <UnreadableItem item={item} onDelete={onDelete} />;
  const label = getScoreLabel(item.score);
  const isPdf = item.sourceType === 'PDF';
  return (
    <li className="fp-glass flex flex-wrap items-center gap-5 rounded-2xl p-5">
      <span
        aria-hidden="true"
        className={`grid size-16 shrink-0 place-items-center rounded-xl text-sm font-extrabold text-white ${isPdf ? 'bg-red-500' : 'bg-[#0e8f6a]'}`}
      >
        {isPdf ? 'PDF' : 'TXT'}
      </span>
      <div className="min-w-0 flex-1 basis-56 border-white/15 sm:border-s sm:ps-5">
        <p dir="auto" className="truncate text-xl font-bold">
          {item.title}
        </p>
        <p className="mt-1 text-sm text-white/70">
          {DATE.format(new Date(item.createdAt))} · {isPdf ? 'PDF' : 'Pasted text'} · Score{' '}
          {item.score}/10
        </p>
        <p
          className={`mt-2 inline-flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1 text-sm font-semibold ring-1 ${PILL[label]}`}
        >
          <ShieldCheck className="size-4" /> {label}
        </p>
      </div>
      <div className="flex gap-3">
        <button
          type="button"
          aria-label={`Open ${item.title}`}
          onClick={onOpen}
          className="fp-btn fp-btn-ghost px-5 py-2.5 text-[#34f5b4]"
        >
          <Eye className="size-5" /> Open
        </button>
        <button
          type="button"
          aria-label={`Delete ${item.title}`}
          onClick={onDelete}
          className="fp-btn border border-red-400/60 bg-red-500/5 px-5 py-2.5 text-red-300 hover:bg-red-500/15"
        >
          <Trash className="size-5" /> Delete
        </button>
      </div>
    </li>
  );
}

import { CheckCircle, Close, FilePdf, Refresh, ShieldCheck } from '@/shared/ui';
import { formatSize } from '../model/validate-file';

type Props = {
  file: Pick<File, 'name' | 'size'>;
  selectedAt: Date;
  dragging: boolean;
  onChooseDifferent: () => void;
  onRemove: () => void;
};

const WHEN = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' });

/**
 * Shown once a PDF is chosen. Only facts the browser already knows: name, type, size and when it
 * was picked. The page count is only known after the server has read the file.
 */
export function SelectedFilePanel({
  file,
  selectedAt,
  dragging,
  onChooseDifferent,
  onRemove,
}: Props) {
  const details: [string, string][] = [
    ['File type', 'PDF'],
    ['File size', formatSize(file.size)],
    ['Selected', WHEN.format(selectedAt)],
  ];

  return (
    <section
      aria-label="Chosen document"
      data-dragging={dragging || undefined}
      className="flex flex-col gap-5 rounded-2xl bg-[#02100d]/50 p-5 ring-1 ring-[#34f5b4]/35 transition-shadow data-[dragging]:ring-2 data-[dragging]:ring-[#34f5b4]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="flex items-center gap-3 text-xl font-bold">
          <FilePdf className="size-7 text-[#34f5b4]" /> Your Document
        </h3>
        <button
          type="button"
          onClick={onChooseDifferent}
          className="fp-btn fp-btn-ghost gap-2 rounded-full px-5 py-2 text-sm font-semibold"
        >
          <Refresh className="size-4" /> Choose Different File
        </button>
      </div>

      <div className="flex items-center gap-4 rounded-xl bg-white/[0.05] p-4 ring-1 ring-white/10">
        <span className="grid size-14 shrink-0 place-items-center rounded-lg bg-red-500 text-xs font-extrabold text-white">
          PDF
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-lg font-semibold">{file.name}</p>
          <p className="flex items-center gap-1.5 text-sm text-[#34f5b4]">
            <CheckCircle className="size-4" /> File Ready
          </p>
        </div>
        <button
          type="button"
          aria-label="Remove file"
          onClick={onRemove}
          className="grid size-9 place-items-center rounded-lg text-white/70 hover:bg-white/10 hover:text-white"
        >
          <Close className="size-5" />
        </button>
      </div>

      <dl className="grid grid-cols-[auto_1fr] gap-x-8 gap-y-2 text-sm">
        {details.map(([name, value]) => (
          <div key={name} className="contents">
            <dt className="text-white/65">{name}</dt>
            <dd className="font-medium">{value}</dd>
          </div>
        ))}
      </dl>

      <p className="flex items-center gap-4 rounded-xl bg-[#34f5b4]/10 p-4 ring-1 ring-[#34f5b4]/30">
        <ShieldCheck className="size-9 shrink-0 text-[#34f5b4]" />
        <span className="text-sm text-white/80">
          <span className="block text-base font-semibold text-[#34f5b4]">
            Document ready for analysis!
          </span>
          Click Analyze Document below to check your contract.
        </span>
      </p>
    </section>
  );
}

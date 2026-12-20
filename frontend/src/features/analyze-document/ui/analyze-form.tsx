'use client';

import { useRef, useState, type DragEvent, type FormEvent, type KeyboardEvent } from 'react';
import { analyze, type AnalysisResult } from '@/entities/analysis';
import { Button, Clipboard, Close, FilePdf, Info, Play, Upload } from '@/shared/ui';
import { formatSize, validateFile } from '../model/validate-file';

type Mode = 'upload' | 'paste';

const MIN_TEXT = 100;

export function AnalyzeForm({ onResult }: { onResult: (result: AnalysisResult) => void }) {
  const [mode, setMode] = useState<Mode>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const picker = useRef<HTMLInputElement>(null);

  function choose(next: File | null) {
    if (!next) return;
    const problem = validateFile(next);
    setError(problem);
    if (!problem) setFile(next);
  }

  function onDrop(event: DragEvent) {
    event.preventDefault();
    setDragging(false);
    choose(event.dataTransfer.files?.[0] ?? null);
  }

  function switchTo(next: Mode) {
    setMode(next);
    setError(null);
  }

  // Arrow keys move between the two tabs, as the tabs pattern expects.
  function onTabKey(event: KeyboardEvent) {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      switchTo(mode === 'upload' ? 'paste' : 'upload');
    }
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    if (mode === 'upload' && !file) {
      setError('Choose a PDF to analyze.');
      return;
    }
    if (mode === 'paste' && text.trim().length < MIN_TEXT) {
      setError(`Paste at least ${MIN_TEXT} characters.`);
      return;
    }
    setBusy(true);
    try {
      onResult(await analyze(mode === 'upload' ? file! : text));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'The analysis failed.');
    } finally {
      setBusy(false);
    }
  }

  const tab =
    'fp-btn justify-center rounded-full px-2 py-3 text-base font-medium whitespace-nowrap sm:px-4 sm:text-lg text-white/85 aria-selected:bg-gradient-to-b aria-selected:from-[#3df5b5] aria-selected:to-[#14d393] aria-selected:text-[#03140f] aria-selected:shadow-[0_8px_24px_-8px_rgb(16_231_160/0.7)] hover:text-white aria-selected:hover:text-[#03140f]';

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      <div
        role="tablist"
        aria-label="How to add your contract"
        onKeyDown={onTabKey}
        className="grid grid-cols-2 rounded-full bg-[#02100d]/80 p-1 ring-1 ring-white/15"
      >
        <button
          type="button"
          role="tab"
          id="tab-upload"
          aria-selected={mode === 'upload'}
          aria-controls="panel-upload"
          tabIndex={mode === 'upload' ? 0 : -1}
          onClick={() => switchTo('upload')}
          className={tab}
        >
          <Upload className="size-6" /> Upload PDF
        </button>
        <button
          type="button"
          role="tab"
          id="tab-paste"
          aria-selected={mode === 'paste'}
          aria-controls="panel-paste"
          tabIndex={mode === 'paste' ? 0 : -1}
          onClick={() => switchTo('paste')}
          className={tab}
        >
          <Clipboard className="size-6" /> Paste Text
        </button>
      </div>

      {mode === 'upload' ? (
        <div role="tabpanel" id="panel-upload" aria-labelledby="tab-upload">
          <input
            ref={picker}
            type="file"
            accept="application/pdf"
            aria-label="Upload a PDF"
            className="sr-only"
            onChange={(e) => {
              choose(e.target.files?.[0] ?? null);
              e.target.value = '';
            }}
          />
          <div
            data-dragging={dragging || undefined}
            onClick={() => picker.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            className="grid min-h-60 cursor-pointer place-items-center rounded-2xl border-2 border-dashed border-white/35 bg-[#02100d]/50 p-6 text-center transition-colors hover:border-[#34f5b4]/70 data-[dragging]:border-[#34f5b4] data-[dragging]:bg-[#34f5b4]/10"
          >
            {file ? (
              <div className="flex w-full max-w-sm items-center gap-4 rounded-xl bg-white/[0.06] p-4 text-left ring-1 ring-[#34f5b4]/40">
                <FilePdf className="size-10 shrink-0 text-[#34f5b4]" />
                <p className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{file.name}</span>
                  <span className="text-sm text-white/65">{formatSize(file.size)}</span>
                </p>
                <button
                  type="button"
                  aria-label="Remove file"
                  onClick={(e) => {
                    e.stopPropagation();
                    setFile(null);
                  }}
                  className="grid size-9 place-items-center rounded-lg text-white/70 hover:bg-white/10 hover:text-white"
                >
                  <Close className="size-5" />
                </button>
              </div>
            ) : (
              <div>
                <Upload className="fp-float mx-auto size-16 text-[#34f5b4] drop-shadow-[0_0_14px_rgb(52_245_180/0.5)]" />
                <p className="mt-3 text-2xl font-semibold">Drag and drop your PDF here</p>
                <p className="mt-2 text-lg text-white/85">
                  or{' '}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      picker.current?.click();
                    }}
                    className="rounded font-medium text-[#34f5b4] underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-[#34f5b4] focus-visible:outline-none"
                  >
                    browse files
                  </button>
                </p>
                <p className="mt-3 text-sm text-white/55">Supported: PDF files (max 10 MB)</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div role="tabpanel" id="panel-paste" aria-labelledby="tab-paste">
          <label htmlFor="contract-text" className="sr-only">
            Contract text
          </label>
          <textarea
            id="contract-text"
            rows={9}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste the contract text here…"
            className="min-h-60 w-full resize-y rounded-2xl border border-white/25 bg-[#02100d]/50 p-4 text-white outline-none placeholder:text-white/45 focus:border-[#34f5b4] focus:ring-4 focus:ring-[#34f5b4]/15"
          />
          <p className="mt-2 text-right text-xs text-white/55">
            {text.trim().length} / {MIN_TEXT} characters minimum
          </p>
        </div>
      )}

      {error && (
        <p
          role="alert"
          className="rounded-xl bg-red-500/15 p-3 text-sm text-red-200 ring-1 ring-red-400/40"
        >
          {error}
        </p>
      )}

      <Button type="submit" variant="brand" disabled={busy}>
        <Play className="size-5" fill="currentColor" />
        {busy ? 'Analyzing…' : 'Analyze Document'}
      </Button>

      <p className="flex items-start gap-3 border-t border-white/10 pt-4 text-sm text-white/70">
        <Info className="mt-0.5 size-5 shrink-0 text-[#34f5b4]" />
        {mode === 'upload' ? (
          <span>
            Tip: You can also paste the contract text directly using the “Paste Text” tab.
          </span>
        ) : (
          <span>
            Tip: Have a file instead? Use the “Upload PDF” tab. Scanned PDFs that are only images
            are not supported yet.
          </span>
        )}
      </p>
    </form>
  );
}

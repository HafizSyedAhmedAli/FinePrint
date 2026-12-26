'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import {
  deleteMyData,
  deleteSaved,
  getSaved,
  isUnreadable,
  listSaved,
  type LibraryPage,
  type SavedDetail,
} from '@/entities/analysis';
import { routes } from '@/shared/config';
import { Button, Download, Folder, LoadingScreen, Search, Trash } from '@/shared/ui';
import { LibraryItem } from './library-item';
import { AnalyzeAnotherBanner } from '@/widgets/analysis-result';
import { SavedView } from './saved-view';

export function Library() {
  const [page, setPage] = useState(0);
  const [version, setVersion] = useState(0);
  const [data, setData] = useState<LibraryPage | null>(null);
  const [open, setOpen] = useState<SavedDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const openRef = useRef<HTMLDivElement>(null);

  const fail = (e: unknown) => setError(e instanceof Error ? e.message : 'Something went wrong.');

  useEffect(() => {
    let cancelled = false;
    listSaved(page)
      .then((next) => {
        if (cancelled) return;
        // Deleting the last item of a page would leave it empty, so step back.
        if (next.items.length === 0 && page > 0) setPage(page - 1);
        else setData(next);
      })
      .catch((e) => {
        if (!cancelled) fail(e);
      });
    return () => {
      cancelled = true;
    };
  }, [page, version]);

  async function run(action: () => Promise<unknown>) {
    setError(null);
    try {
      await action();
    } catch (e) {
      fail(e);
    }
  }

  const remove = (id: string, title: string) =>
    run(async () => {
      if (
        !window.confirm(
          title ? `Delete "${title}"?` : 'Delete this analysis that cannot be opened?',
        )
      )
        return;
      await deleteSaved(id);
      if (open?.summary.id === id) setOpen(null);
      setVersion((v) => v + 1);
    });

  const removeAll = () =>
    run(async () => {
      if (!window.confirm('Delete everything you have saved? This cannot be undone.')) return;
      await deleteMyData();
      setOpen(null);
      setPage(0);
      setVersion((v) => v + 1);
    });

  function openItem(id: string) {
    return run(async () => {
      setOpen(await getSaved(id));
      requestAnimationFrame(() => openRef.current?.scrollIntoView({ behavior: 'smooth' }));
    });
  }

  // The list is paged by the server, so the search narrows the page that is on screen.
  const needle = query.trim().toLowerCase();
  const shown = (data?.items ?? []).filter((i) => i.title.toLowerCase().includes(needle));
  // Counted on the whole page, not on what the search leaves on screen.
  const unreadable = (data?.items ?? []).filter(isUnreadable).length;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <Folder className="size-16 shrink-0 text-[#34f5b4] drop-shadow-[0_0_16px_rgb(52_245_180/0.45)]" />
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
              Your <span className="fp-grad-text">Library</span>
            </h1>
            <p className="mt-2 text-white/80">
              Access your past analyses, review results, and manage your documents.
            </p>
          </div>
        </div>
        <label className="relative block w-full sm:w-72">
          <span className="sr-only">Search saved analyses</span>
          <Search className="absolute start-4 top-1/2 size-5 -translate-y-1/2 text-white/70" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search this page…"
            className="w-full rounded-full border border-white/25 bg-white/5 py-3 ps-12 pe-4 text-white placeholder:text-white/50 focus:border-[#34f5b4] focus:outline-none"
          />
        </label>
      </header>

      {error && (
        <p role="alert" className="text-red-300">
          {error}
        </p>
      )}
      {!data && !error && (
        <LoadingScreen variant="inline" message="Fetching your saved analyses…" />
      )}
      {data?.total === 0 && (
        <div className="fp-glass flex flex-col items-center gap-4 rounded-2xl p-8 text-center">
          <p>You have not saved anything yet.</p>
          <Link href={routes.analyze} className="fp-btn fp-btn-primary px-6 py-3">
            Analyze a document
          </Link>
        </div>
      )}
      {data && data.total > 0 && shown.length === 0 && (
        <p>No saved analysis on this page matches “{query.trim()}”.</p>
      )}

      {unreadable > 0 && (
        <p
          role="status"
          className="rounded-2xl bg-amber-400/10 p-4 text-sm text-amber-100 ring-1 ring-amber-300/30"
        >
          {unreadable === 1
            ? '1 saved analysis on this page can’t be opened'
            : `${unreadable} saved analyses on this page can’t be opened`}
          . {unreadable === 1 ? 'It was' : 'They were'} saved with a different encryption key, or
          the data is damaged. Your other analyses are not affected, and you can delete{' '}
          {unreadable === 1 ? 'it' : 'them'}.
        </p>
      )}

      <ul className="flex flex-col gap-4">
        {shown.map((item) => (
          <LibraryItem
            key={item.id}
            item={item}
            onOpen={() => openItem(item.id)}
            onDelete={() => remove(item.id, item.title)}
          />
        ))}
      </ul>

      {data && data.total > data.size && (
        <nav aria-label="Pages" className="flex items-center justify-between">
          <Button type="button" disabled={page === 0} onClick={() => setPage(page - 1)}>
            Previous
          </Button>
          <span>
            Page {page + 1} of {Math.ceil(data.total / data.size)}
          </span>
          <Button
            type="button"
            disabled={(page + 1) * data.size >= data.total}
            onClick={() => setPage(page + 1)}
          >
            Next
          </Button>
        </nav>
      )}

      {open && (
        <div ref={openRef} className="scroll-mt-24">
          <SavedView key={open.summary.id} detail={open} />
        </div>
      )}

      {data && data.total > 0 && (
        <div className="flex flex-wrap items-center justify-center gap-4">
          <a
            className="fp-btn fp-btn-ghost px-7 py-3 text-[#34f5b4]"
            href="/api/v1/me/export"
            download
          >
            <Download className="size-5" /> Export my data
          </a>
          <button
            type="button"
            onClick={removeAll}
            className="fp-btn border border-red-400/60 bg-red-500/5 px-7 py-3 text-red-300 hover:bg-red-500/15"
          >
            <Trash className="size-5" /> Delete all my data
          </button>
        </div>
      )}
      {open && <AnalyzeAnotherBanner href={routes.analyze} />}
    </div>
  );
}

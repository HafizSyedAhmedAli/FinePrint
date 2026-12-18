'use client';

import { useEffect, useState } from 'react';
import {
  deleteMyData,
  deleteSaved,
  getSaved,
  listSaved,
  type LibraryPage,
  type SavedDetail,
} from '@/entities/analysis';
import { Button } from '@/shared/ui';
import { SavedView } from './saved-view';

export function Library() {
  const [page, setPage] = useState(0);
  const [version, setVersion] = useState(0);
  const [data, setData] = useState<LibraryPage | null>(null);
  const [open, setOpen] = useState<SavedDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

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
      if (!window.confirm(`Delete "${title}"?`)) return;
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

  return (
    <div className="flex flex-col gap-4">
      {error && (
        <p role="alert" className="text-red-600">
          {error}
        </p>
      )}
      {!data && !error && <p role="status">Loading…</p>}
      {data?.total === 0 && <p>You have not saved anything yet.</p>}

      <ul className="flex flex-col gap-2">
        {data?.items.map((item) => (
          <li
            key={item.id}
            className="flex items-center justify-between gap-2 rounded border border-neutral-400 p-3"
          >
            <div>
              <p className="font-semibold" dir="auto">
                {item.title}
              </p>
              <p className="text-sm">
                Score {item.score}/10 · {new Date(item.createdAt).toLocaleDateString()}
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                type="button"
                aria-label={`Open ${item.title}`}
                onClick={() => run(async () => setOpen(await getSaved(item.id)))}
              >
                Open
              </Button>
              <Button
                type="button"
                aria-label={`Delete ${item.title}`}
                onClick={() => remove(item.id, item.title)}
              >
                Delete
              </Button>
            </div>
          </li>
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

      {open && <SavedView key={open.summary.id} detail={open} />}

      {data && data.total > 0 && (
        <div className="flex flex-wrap items-center gap-4">
          <a className="underline" href="/api/v1/me/export" download>
            Export my data
          </a>
          <Button type="button" onClick={removeAll}>
            Delete all my data
          </Button>
        </div>
      )}
    </div>
  );
}

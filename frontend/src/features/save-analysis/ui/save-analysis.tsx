'use client';

import { useState, type FormEvent } from 'react';
import { saveAnalysis, type AnalysisResult } from '@/entities/analysis';
import { Button, TextField } from '@/shared/ui';

export function SaveAnalysis({ result }: { result: AnalysisResult }) {
  const [title, setTitle] = useState('');
  const [status, setStatus] = useState<'idle' | 'busy' | 'saved'>('idle');
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    if (!title.trim()) {
      setError('Give it a title first.');
      return;
    }
    setStatus('busy');
    try {
      await saveAnalysis(title.trim(), result.sourceType, result.text);
      setStatus('saved');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Saving failed.');
      setStatus('idle');
    }
  }

  if (status === 'saved')
    return (
      <p
        role="status"
        className="rounded-xl bg-[#34f5b4]/15 p-3 text-[#6dffd0] ring-1 ring-[#34f5b4]/40"
      >
        Saved to your library.
      </p>
    );

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-2">
      <TextField
        variant="auth"
        label="Title"
        maxLength={200}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        error={error ?? undefined}
      />
      <p className="text-sm text-white/70">
        Saving stores the score and the flagged sentences, not the whole document.
      </p>
      <Button
        type="submit"
        variant="brand"
        className="sm:w-auto sm:self-start sm:px-8"
        disabled={status === 'busy'}
      >
        Save to library
      </Button>
    </form>
  );
}

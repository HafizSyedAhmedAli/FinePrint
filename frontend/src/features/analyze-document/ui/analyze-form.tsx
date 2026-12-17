'use client';

import { useState, type FormEvent } from 'react';
import { analyze, type AnalysisResult } from '@/entities/analysis';
import { Button } from '@/shared/ui';

export function AnalyzeForm({ onResult }: { onResult: (result: AnalysisResult) => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    if (!file && text.trim().length < 100) {
      setError('Choose a PDF or paste at least 100 characters.');
      return;
    }
    setBusy(true);
    try {
      onResult(await analyze(file ?? text));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'The analysis failed.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <label className="flex flex-col gap-1">
        Upload a PDF
        <input
          type="file"
          accept="application/pdf"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
      </label>
      <label className="flex flex-col gap-1">
        Or paste the text
        <textarea
          rows={8}
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="rounded border border-neutral-400 bg-transparent p-2"
        />
      </label>
      {file && text && <p className="text-sm">The PDF will be analyzed, not the pasted text.</p>}
      {error && (
        <p role="alert" className="text-red-600">
          {error}
        </p>
      )}
      <Button type="submit" disabled={busy}>
        {busy ? 'Analyzing…' : 'Analyze'}
      </Button>
    </form>
  );
}

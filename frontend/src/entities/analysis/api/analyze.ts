import { apiFetch } from '@/shared/api';
import type { AnalysisResult } from '../model/types';

/** Sends a PDF file or pasted text. Nothing is stored on the server. */
export function analyze(input: File | string): Promise<AnalysisResult> {
  let body: unknown = { text: input };
  if (input instanceof File) {
    const form = new FormData();
    form.append('file', input);
    body = form;
  }
  return apiFetch<AnalysisResult>('/api/v1/analyses', { method: 'POST', body });
}

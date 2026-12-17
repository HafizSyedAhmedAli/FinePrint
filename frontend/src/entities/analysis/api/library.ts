import { apiFetch } from '@/shared/api';
import type { LibraryPage, SavedDetail, SourceType } from '../model/library';

const URL = '/api/v1/me/analyses';

export function saveAnalysis(title: string, sourceType: SourceType, text: string) {
  return apiFetch<{ id: string }>(URL, { method: 'POST', body: { title, sourceType, text } });
}

export function listSaved(page: number) {
  return apiFetch<LibraryPage>(`${URL}?page=${page}&size=10`);
}

export function getSaved(id: string) {
  return apiFetch<SavedDetail>(`${URL}/${id}`);
}

export function deleteSaved(id: string) {
  return apiFetch(`${URL}/${id}`, { method: 'DELETE' });
}

export function deleteMyData() {
  return apiFetch('/api/v1/me/data', { method: 'DELETE' });
}

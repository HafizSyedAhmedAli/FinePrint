import type { Explanation, Finding } from './types';

export type SourceType = 'TEXT' | 'PDF';

export type SavedSummary = {
  id: string;
  title: string;
  sourceType: SourceType;
  score: number;
  createdAt: string;
};

export type LibraryPage = { items: SavedSummary[]; page: number; size: number; total: number };

export type SavedDetail = {
  summary: SavedSummary;
  findings: Finding[];
  explanations: Explanation[];
};

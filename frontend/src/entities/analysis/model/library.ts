import type { Explanation, Finding } from './types';

export type SourceType = 'TEXT' | 'PDF';

export type SavedSummary = {
  id: string;
  title: string;
  sourceType: SourceType;
  score: number;
  classifierVersion: string;
  rulesetVersion: string;
  createdAt: string;
};

export type LibraryPage = { items: SavedSummary[]; page: number; size: number; total: number };

export type SavedDetail = {
  summary: SavedSummary;
  findings: Finding[];
  explanations: Explanation[];
};

/** The keyword stand-in is not a trained model, and every result must say so. */
export const isStandIn = (classifierVersion?: string) =>
  !classifierVersion || classifierVersion.startsWith('keyword-standin');

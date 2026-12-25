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
  /**
   * False when the server could not decrypt the title (saved with another key, or damaged). The
   * title is then empty and the analysis cannot be opened, only deleted. Missing means readable,
   * so an older server keeps working.
   */
  readable?: boolean;
};

export const isUnreadable = (item: Pick<SavedSummary, 'readable'>) => item.readable === false;

export type LibraryPage = { items: SavedSummary[]; page: number; size: number; total: number };

export type SavedDetail = {
  summary: SavedSummary;
  findings: Finding[];
  explanations: Explanation[];
};

/** The keyword stand-in is not a trained model, and every result must say so. */
export const isStandIn = (classifierVersion?: string) =>
  !classifierVersion || classifierVersion.startsWith('keyword-standin');

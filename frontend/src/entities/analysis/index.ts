export { analyze } from './api/analyze';
export { splitByEvidence, type Segment } from './lib/highlight';
export { getScoreLabel, type ScoreLabel } from './model/score-label';
export { messages } from './model/messages';
export { worstSeverity } from './model/severity';
export type {
  AnalysisResult,
  Category,
  Explanation,
  Finding,
  Language,
  Severity,
} from './model/types';
export { deleteMyData, deleteSaved, getSaved, listSaved, saveAnalysis } from './api/library';
export type { LibraryPage, SavedDetail, SavedSummary, SourceType } from './model/library';
export { isStandIn, isUnreadable } from './model/library';

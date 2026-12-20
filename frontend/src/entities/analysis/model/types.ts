export type Severity = 'LOW' | 'MEDIUM' | 'HIGH';

export type Category =
  'AUTO_RENEWAL' | 'CANCELLATION' | 'PRICE_CHANGES' | 'DATA_SHARING' | 'ARBITRATION' | 'LIABILITY';

export type Finding = {
  category: Category;
  severity: Severity;
  confidence: number;
  clausePosition: number;
  evidenceStart: number;
  evidenceEnd: number;
  evidenceText: string;
  reasons: string[];
  safeguards: string[];
  countedInScore: boolean;
};

export type AnalysisResult = {
  sourceType: 'TEXT' | 'PDF';
  pageCount?: number | null;
  text: string;
  classifier: { name: string; version: string; trainedModel: boolean };
  rulesetVersion: string;
  score: number;
  scoreScale: string;
  findings: Finding[];
  disclaimer: string;
  explanations: Explanation[];
};

export type Explanation = {
  category: Category;
  severity: Severity;
  textEn: string;
  textUr: string;
  reviewed: boolean;
};

export type Language = 'en' | 'ur';

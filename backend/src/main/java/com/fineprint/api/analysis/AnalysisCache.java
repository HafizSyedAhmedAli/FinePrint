package com.fineprint.api.analysis;

import com.fineprint.api.scoring.ScoreBreakdown;
import java.util.List;
import java.util.Optional;

/**
 * Remembers the findings and score for a document that was analysed recently, so the same text is
 * not analysed twice. The key is the text hash plus the classifier and ruleset versions, so a new
 * classifier or rule change never serves old answers. The document text itself is not kept (only
 * the short evidence quotes). One implementation keeps entries in memory, the other in Redis so
 * every API instance shares them.
 */
public interface AnalysisCache {

  /** What is kept for one analysed document. */
  record Cached(ScoreBreakdown breakdown, List<Finding> findings) {}

  static String key(String textHash, ClassifierInfo classifier, String rulesetVersion) {
    return textHash + "|" + classifier.name() + ":" + classifier.version() + "|" + rulesetVersion;
  }

  Optional<Cached> get(String key);

  void put(String key, Cached value);
}

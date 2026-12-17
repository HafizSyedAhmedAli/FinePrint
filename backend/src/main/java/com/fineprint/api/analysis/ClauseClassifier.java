package com.fineprint.api.analysis;

import com.fineprint.api.ingestion.Clause;
import java.util.List;

/**
 * Decides which risk categories a clause belongs to. The keyword stand-in implements this now; the
 * fine-tuned Legal-BERT service replaces it in FYDP-II without touching the rest of the pipeline.
 * The version is stored with every result and becomes part of the cache key.
 */
public interface ClauseClassifier {

  ClassifierInfo info();

  /** Zero or more categories for one clause. A clause can belong to several. */
  List<Prediction> predict(Clause clause);
}

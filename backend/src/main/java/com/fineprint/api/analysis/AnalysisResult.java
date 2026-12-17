package com.fineprint.api.analysis;

import com.fineprint.api.explanation.Explanation;
import com.fineprint.api.ingestion.SourceType;
import com.fineprint.api.scoring.ScoreBreakdown;
import java.util.List;

/**
 * Everything the result page needs. Offsets in the findings point into {@code text}. The score runs
 * from 1 (lowest risk) to 10 (highest risk).
 */
public record AnalysisResult(
    SourceType sourceType,
    String textHash,
    Integer pageCount,
    String text,
    ClassifierInfo classifier,
    String rulesetVersion,
    int score,
    ScoreBreakdown scoreBreakdown,
    String scoreScale,
    List<Finding> findings,
    String disclaimer,
    List<Explanation> explanations) {

  public AnalysisResult withExplanations(List<Explanation> added) {
    return new AnalysisResult(
        sourceType,
        textHash,
        pageCount,
        text,
        classifier,
        rulesetVersion,
        score,
        scoreBreakdown,
        scoreScale,
        findings,
        disclaimer,
        added);
  }
}

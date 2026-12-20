package com.fineprint.api.analysis;

import com.fineprint.api.ingestion.Clause;
import com.fineprint.api.ingestion.IngestedDocument;
import com.fineprint.api.scoring.Assessment;
import com.fineprint.api.scoring.Category;
import com.fineprint.api.scoring.ScoreBreakdown;
import com.fineprint.api.scoring.ScoreCalculator;
import com.fineprint.api.scoring.SeverityRules;
import java.time.Clock;
import java.time.Duration;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

/**
 * Runs the classifier over every clause, rates each hit with the severity rules and works out the
 * score. Nothing is stored, and the document text is never logged.
 */
@Service
public class AnalysisService {

  /** Changes whenever the severity rules or the score formula change. Part of the cache key. */
  public static final String RULESET_VERSION = "rules-1";

  static final String SCORE_SCALE = "1 = lowest risk, 10 = highest risk";
  public static final String DISCLAIMER =
      "FinePrint is a consumer-awareness tool and does not give legal advice.";

  /** Best finding of a category first: more severe, then more confident, then earlier. */
  private static final Comparator<Finding> BEST_FIRST =
      Comparator.comparing((Finding f) -> f.severity().ordinal())
          .reversed()
          .thenComparing(Comparator.comparingDouble(Finding::confidence).reversed())
          .thenComparingInt(Finding::clausePosition);

  private final ClauseClassifier classifier;
  private final AnalysisCache cache;

  @Autowired
  public AnalysisService(ClauseClassifier classifier, AnalysisCache cache) {
    this.classifier = classifier;
    this.cache = cache;
  }

  /** Without a cache: every call analyses the document again. Used by unit tests. */
  public AnalysisService(ClauseClassifier classifier) {
    this(classifier, new InMemoryAnalysisCache(Clock.systemUTC(), 0, Duration.ZERO));
  }

  public AnalysisResult analyze(IngestedDocument document) {
    String key = AnalysisCache.key(document.textHash(), classifier.info(), RULESET_VERSION);
    Optional<AnalysisCache.Cached> hit = cache.get(key);
    if (hit.isPresent()) {
      return resultOf(document, hit.get().breakdown(), hit.get().findings());
    }
    AnalysisResult result = analyzeFresh(document);
    cache.put(key, new AnalysisCache.Cached(result.scoreBreakdown(), result.findings()));
    return result;
  }

  private AnalysisResult analyzeFresh(IngestedDocument document) {
    boolean documentMentionsCancellation =
        document.clauses().stream().anyMatch(c -> SeverityRules.mentionsCancellation(c.text()));

    List<Finding> found = new ArrayList<>();
    for (Clause clause : document.clauses()) {
      for (Prediction prediction : classifier.predict(clause)) {
        Assessment assessment =
            SeverityRules.assess(
                prediction.category(), clause.text(), documentMentionsCancellation);
        found.add(toFinding(document.text(), clause, prediction, assessment));
      }
    }

    List<Finding> findings = markDuplicates(found);
    ScoreBreakdown breakdown =
        ScoreCalculator.calculate(
            findings.stream().filter(Finding::countedInScore).map(Finding::severity).toList());

    return resultOf(document, breakdown, findings);
  }

  private AnalysisResult resultOf(
      IngestedDocument document, ScoreBreakdown breakdown, List<Finding> findings) {
    return new AnalysisResult(
        document.sourceType(),
        document.textHash(),
        document.pageCount(),
        document.text(),
        classifier.info(),
        RULESET_VERSION,
        breakdown.total(),
        breakdown,
        SCORE_SCALE,
        findings,
        DISCLAIMER,
        List.of());
  }

  private static Finding toFinding(
      String text, Clause clause, Prediction prediction, Assessment assessment) {
    return new Finding(
        prediction.category(),
        assessment.severity(),
        prediction.confidence(),
        clause.position(),
        prediction.evidenceStart(),
        prediction.evidenceEnd(),
        text.substring(prediction.evidenceStart(), prediction.evidenceEnd()),
        assessment.reasons(),
        assessment.safeguards(),
        true);
  }

  /** Keeps every finding but flags all except the best one per category as not counted. */
  private static List<Finding> markDuplicates(List<Finding> found) {
    Map<Category, Finding> best = new EnumMap<>(Category.class);
    for (Finding finding : found) {
      best.merge(finding.category(), finding, (a, b) -> BEST_FIRST.compare(a, b) <= 0 ? a : b);
    }
    return found.stream()
        .map(f -> f == best.get(f.category()) ? f : withCounted(f, false))
        .sorted(Comparator.comparingInt(Finding::evidenceStart).thenComparing(Finding::category))
        .toList();
  }

  private static Finding withCounted(Finding f, boolean counted) {
    return new Finding(
        f.category(),
        f.severity(),
        f.confidence(),
        f.clausePosition(),
        f.evidenceStart(),
        f.evidenceEnd(),
        f.evidenceText(),
        f.reasons(),
        f.safeguards(),
        counted);
  }
}

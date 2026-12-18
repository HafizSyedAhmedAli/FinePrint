package com.fineprint.api.analysis;

import static org.assertj.core.api.Assertions.assertThat;

import com.fineprint.api.ingestion.Clause;
import com.fineprint.api.ingestion.IngestedDocument;
import com.fineprint.api.ingestion.SourceType;
import com.fineprint.api.scoring.Category;
import com.fineprint.api.scoring.Severity;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;

class AnalysisServiceTest {

  private final AnalysisService service = new AnalysisService(new KeywordClauseClassifier());

  /** Splits on blank lines, like the real segmenter, and keeps the document offsets. */
  private static IngestedDocument document(String text) {
    List<Clause> clauses = new ArrayList<>();
    int start = 0;
    for (String part : text.split("\n\n", -1)) {
      if (part.strip().length() >= 15) {
        clauses.add(new Clause(clauses.size(), part, start, start + part.length()));
      }
      start += part.length() + 2;
    }
    return new IngestedDocument(SourceType.TEXT, text, "hash", null, clauses);
  }

  private static Finding finding(AnalysisResult result, Category category) {
    return result.findings().stream()
        .filter(f -> f.category() == category && f.countedInScore())
        .findFirst()
        .orElseThrow();
  }

  @Test
  void autoRenewalWithoutCancellationIsHighAndScoresAtLeastSeven() {
    AnalysisResult result =
        service.analyze(
            document("This subscription renews automatically every month at the current price."));

    assertThat(finding(result, Category.AUTO_RENEWAL).severity()).isEqualTo(Severity.HIGH);
    assertThat(result.score()).isGreaterThanOrEqualTo(7);
  }

  @Test
  void aDocumentWithNoRiskPhrasesScoresOneWithNoFindings() {
    AnalysisResult result =
        service.analyze(
            document("Welcome to our website. We hope you enjoy your visit here today."));

    assertThat(result.findings()).isEmpty();
    assertThat(result.score()).isEqualTo(1);
  }

  @Test
  void everyFindingQuotesTheExactTextItPointsTo() {
    String text =
        "1. Renewal. Your subscription renews automatically every month until it ends.\n\n"
            + "2. Arbitration. Any dispute will be resolved only by binding arbitration. "
            + "You waive your right to a jury trial and to join a class action.\n\n"
            + "3. Data. We sell your personal information to advertisers.";
    AnalysisResult result = service.analyze(document(text));

    assertThat(result.findings()).hasSize(3);
    for (Finding f : result.findings()) {
      assertThat(result.text().substring(f.evidenceStart(), f.evidenceEnd()))
          .isEqualTo(f.evidenceText())
          .isNotBlank();
    }
    assertThat(result.score()).isEqualTo(9); // three HIGH: 7 + 1 + 1
  }

  @Test
  void aCategoryFoundSeveralTimesIsCountedOnceUsingTheBestFinding() {
    String text =
        "1. Disputes. Any dispute will be settled by binding arbitration.\n\n"
            + "2. More disputes. Disputes go to binding arbitration and you waive your right to a jury trial.\n\n"
            + "3. Even more. Arbitration costs are shared by both sides.";
    AnalysisResult result = service.analyze(document(text));

    List<Finding> arbitration =
        result.findings().stream().filter(f -> f.category() == Category.ARBITRATION).toList();
    assertThat(arbitration).hasSize(3);
    assertThat(arbitration.stream().filter(Finding::countedInScore)).hasSize(1);
    assertThat(finding(result, Category.ARBITRATION).clausePosition()).isEqualTo(1);
    assertThat(finding(result, Category.ARBITRATION).severity()).isEqualTo(Severity.HIGH);
    assertThat(result.score()).isEqualTo(7);
  }

  @Test
  void theResultSaysWhichClassifierWasUsedAndHowToReadTheScore() {
    AnalysisResult result =
        service.analyze(document("Any dispute will be resolved only by binding arbitration."));

    assertThat(result.classifier().trainedModel()).isFalse();
    assertThat(result.rulesetVersion()).isEqualTo(AnalysisService.RULESET_VERSION);
    assertThat(result.scoreScale()).contains("highest risk");
    assertThat(result.disclaimer()).contains("does not give legal advice");
    assertThat(result.scoreBreakdown().total()).isEqualTo(result.score());
  }

  @Test
  void findingsAreInDocumentOrder() {
    String text =
        "1. Data. We sell your personal information to advertisers.\n\n"
            + "2. Renewal. Your subscription renews automatically every month until it ends.";
    AnalysisResult result = service.analyze(document(text));

    assertThat(result.findings()).extracting(Finding::evidenceStart).isSorted();
  }
}

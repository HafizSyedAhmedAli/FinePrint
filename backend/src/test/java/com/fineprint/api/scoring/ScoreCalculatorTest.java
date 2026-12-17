package com.fineprint.api.scoring;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Collections;
import java.util.List;
import org.junit.jupiter.api.Test;

class ScoreCalculatorTest {

  private static int score(Severity... severities) {
    return ScoreCalculator.calculate(List.of(severities)).total();
  }

  @Test
  void noFindingsScoreOne() {
    ScoreBreakdown breakdown = ScoreCalculator.calculate(List.of());
    assertThat(breakdown.total()).isEqualTo(1);
    assertThat(breakdown.worstSeverity()).isNull();
  }

  @Test
  void theWorstSeveritySetsTheBase() {
    assertThat(score(Severity.LOW)).isEqualTo(2);
    assertThat(score(Severity.MEDIUM)).isEqualTo(4);
    assertThat(score(Severity.HIGH)).isEqualTo(7);
  }

  @Test
  void aSingleHighIsAtLeastSeven() {
    assertThat(score(Severity.HIGH, Severity.LOW)).isGreaterThanOrEqualTo(7);
  }

  @Test
  void furtherFindingsAddHalfPointsForMediumAndWholePointsForHigh() {
    assertThat(score(Severity.HIGH, Severity.HIGH)).isEqualTo(8);
    assertThat(score(Severity.HIGH, Severity.MEDIUM)).isEqualTo(8); // 7.5 rounds up
    assertThat(score(Severity.MEDIUM, Severity.MEDIUM)).isEqualTo(5); // 4.5 rounds up
  }

  @Test
  void lowFindingsNeverAddAnything() {
    assertThat(score(Severity.MEDIUM, Severity.LOW, Severity.LOW)).isEqualTo(4);
  }

  @Test
  void theScoreIsCappedAtTen() {
    assertThat(ScoreCalculator.calculate(Collections.nCopies(6, Severity.HIGH)).total())
        .isEqualTo(10);
  }
}

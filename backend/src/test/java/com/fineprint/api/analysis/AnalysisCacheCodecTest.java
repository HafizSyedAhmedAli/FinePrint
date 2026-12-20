package com.fineprint.api.analysis;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.fineprint.api.scoring.Category;
import com.fineprint.api.scoring.ScoreBreakdown;
import com.fineprint.api.scoring.Severity;
import java.util.List;
import org.junit.jupiter.api.Test;

class AnalysisCacheCodecTest {

  private static Finding finding(String evidence, List<String> reasons, List<String> safeguards) {
    return new Finding(
        Category.DATA_SHARING,
        Severity.HIGH,
        0.75,
        3,
        120,
        120 + evidence.length(),
        evidence,
        reasons,
        safeguards,
        true);
  }

  @Test
  void aCachedAnalysisSurvivesTheRoundTrip() {
    AnalysisCache.Cached cached =
        new AnalysisCache.Cached(
            new ScoreBreakdown(Severity.HIGH, 7, 0.5, 8),
            List.of(
                finding("We sell your data.", List.of("SELLS_DATA"), List.of("OPT_OUT_AVAILABLE")),
                finding("Plain.", List.of(), List.of())));

    assertThat(AnalysisCacheCodec.decode(AnalysisCacheCodec.encode(cached))).isEqualTo(cached);
  }

  @Test
  void evidenceWithSeparatorsNewlinesAndUrduIsKeptExactly() {
    String evidence = "a|b\nc,d \"quoted\" \\ یہ معاہدہ";
    AnalysisCache.Cached cached =
        new AnalysisCache.Cached(
            new ScoreBreakdown(Severity.MEDIUM, 4, 0, 4),
            List.of(finding(evidence, List.of("X"), List.of())));

    AnalysisCache.Cached back = AnalysisCacheCodec.decode(AnalysisCacheCodec.encode(cached));

    assertThat(back.findings().get(0).evidenceText()).isEqualTo(evidence);
  }

  @Test
  void aDocumentWithNoFindingsHasNoWorstSeverity() {
    AnalysisCache.Cached cached =
        new AnalysisCache.Cached(new ScoreBreakdown(null, 1, 0, 1), List.of());

    AnalysisCache.Cached back = AnalysisCacheCodec.decode(AnalysisCacheCodec.encode(cached));

    assertThat(back.breakdown().worstSeverity()).isNull();
    assertThat(back.findings()).isEmpty();
  }

  @Test
  void unknownOrBrokenTextIsRejected() {
    assertThatThrownBy(() -> AnalysisCacheCodec.decode("v9\nHIGH|7|0.0|7"))
        .isInstanceOf(IllegalArgumentException.class);
    assertThatThrownBy(() -> AnalysisCacheCodec.decode("garbage"))
        .isInstanceOf(IllegalArgumentException.class);
    assertThatThrownBy(() -> AnalysisCacheCodec.decode("v1\nHIGH|7|0.0|7\nDATA_SHARING|HIGH"))
        .isInstanceOf(IllegalArgumentException.class);
  }
}

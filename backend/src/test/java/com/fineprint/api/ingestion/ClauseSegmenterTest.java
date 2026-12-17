package com.fineprint.api.ingestion;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;

class ClauseSegmenterTest {

  @Test
  void oneClausePerParagraphWithPositionsAndOffsets() {
    String text = "First clause is here.\n\nSecond clause is here too.";

    List<Clause> clauses = ClauseSegmenter.segment(text);

    assertThat(clauses).hasSize(2);
    assertThat(clauses.get(1).position()).isEqualTo(1);
    assertThat(clauses.get(1).startOffset()).isEqualTo(23);
    assertThat(clauses.get(1).endOffset()).isEqualTo(text.length());
  }

  @Test
  void offsetsAlwaysPointAtTheClauseText() {
    String text =
        "1. Your content. You keep ownership.\n\n2. Arbitration. Any dispute goes to arbitration.";

    for (Clause clause : ClauseSegmenter.segment(text)) {
      assertThat(text.substring(clause.startOffset(), clause.endOffset())).isEqualTo(clause.text());
    }
  }

  @Test
  void doesNotSplitAtAbbreviations() {
    List<Clause> clauses =
        ClauseSegmenter.segment(
            "We may notify you, e.g. by email, of changes. Acme Inc. is a word.");

    assertThat(clauses).hasSize(1);
  }

  @Test
  void splitsALongParagraphAtSentenceBoundaries() {
    String text = "This is a fairly long sentence about nothing in particular. ".repeat(60).strip();

    List<Clause> clauses = ClauseSegmenter.segment(text);

    assertThat(clauses).hasSizeGreaterThanOrEqualTo(3);
    assertThat(clauses)
        .allSatisfy(
            c -> {
              assertThat(c.text().length()).isLessThanOrEqualTo(ClauseSegmenter.MAX_CLAUSE_CHARS);
              assertThat(c.text()).endsWith(".");
            });
  }

  @Test
  void cutsAnUnbrokenRunOfText() {
    List<Clause> clauses = ClauseSegmenter.segment("x".repeat(3000));

    assertThat(clauses).hasSize(3);
    assertThat(clauses).allSatisfy(c -> assertThat(c.text().length()).isLessThanOrEqualTo(1200));
  }

  @Test
  void dropsFragmentsThatAreTooShortOrHaveNoLetters() {
    assertThat(ClauseSegmenter.segment("12\n\nPage\n\n• \n\n")).isEmpty();
    assertThat(ClauseSegmenter.segment("")).isEmpty();
  }
}

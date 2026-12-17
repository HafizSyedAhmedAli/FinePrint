package com.fineprint.api.ingestion;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class TextNormalizerTest {

  @Test
  void nullAndBlankBecomeEmpty() {
    assertThat(TextNormalizer.normalize(null)).isEmpty();
    assertThat(TextNormalizer.normalize("   \n \n")).isEmpty();
  }

  @Test
  void removesHyphenationAtLineEnds() {
    assertThat(TextNormalizer.normalize("the agree-\nment is here"))
        .isEqualTo("the agreement is here");
  }

  @Test
  void keepsHyphenBeforeCapitalOrDigit() {
    assertThat(TextNormalizer.normalize("see Section 2-\nA below"))
        .isEqualTo("see Section 2- A below");
  }

  @Test
  void collapsesOddSpacesAndFoldsLigatures() {
    assertThat(TextNormalizer.normalize("a\u00A0\u00A0b\tc")).isEqualTo("a b c");
    assertThat(TextNormalizer.normalize("\uFB01ne print\u00AD")).isEqualTo("fine print");
  }

  @Test
  void joinsHardWrappedLines() {
    assertThat(TextNormalizer.normalize("line one\r\nline two")).isEqualTo("line one line two");
    assertThat(TextNormalizer.normalize("You must pay\n100 users per month"))
        .isEqualTo("You must pay 100 users per month");
  }

  @Test
  void keepsParagraphsApartAndCollapsesBlankLines() {
    assertThat(TextNormalizer.normalize("First para.\n\n\n\nSecond para."))
        .isEqualTo("First para.\n\nSecond para.");
  }

  @Test
  void startsNewParagraphAfterSentenceEndFollowedByCapital() {
    assertThat(TextNormalizer.normalize("We may stop the service.\nYou may cancel."))
        .isEqualTo("We may stop the service.\n\nYou may cancel.");
  }

  @Test
  void keepsListItemsSeparate() {
    assertThat(TextNormalizer.normalize("Intro text:\n(a) first\n(b) second\n1.2 third"))
        .isEqualTo("Intro text:\n\n(a) first\n\n(b) second\n\n1.2 third");
  }

  @Test
  void keepsAHeadingWithTheTextBelowIt() {
    assertThat(TextNormalizer.normalize("Liability\nTo the maximum extent we are not liable."))
        .isEqualTo("Liability\nTo the maximum extent we are not liable.");
  }

  @Test
  void doesNotTreatAShortLineEndingInACommaAsAHeading() {
    assertThat(TextNormalizer.normalize("short line,\nContinues here"))
        .isEqualTo("short line, Continues here");
  }

  @Test
  void dropsPageNumbers() {
    assertThat(TextNormalizer.normalize("Terms\n\nPage 3 of 10\n\nmore text here"))
        .isEqualTo("Terms\n\nmore text here");
  }
}

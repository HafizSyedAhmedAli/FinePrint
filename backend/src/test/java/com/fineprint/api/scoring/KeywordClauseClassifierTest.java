package com.fineprint.api.analysis;

import static org.assertj.core.api.Assertions.assertThat;

import com.fineprint.api.ingestion.Clause;
import com.fineprint.api.scoring.Category;
import java.util.List;
import org.junit.jupiter.api.Test;

class KeywordClauseClassifierTest {

  private final KeywordClauseClassifier classifier = new KeywordClauseClassifier();

  private static Clause clause(String text, int start) {
    return new Clause(0, text, start, start + text.length());
  }

  @Test
  void admitsThatItIsNotATrainedModel() {
    assertThat(classifier.info().trainedModel()).isFalse();
    assertThat(classifier.info().name()).isEqualTo("keyword-standin");
  }

  @Test
  void findsEachOfTheSixCategories() {
    assertThat(categoryOf("Your plan renews automatically every year."))
        .isEqualTo(Category.AUTO_RENEWAL);
    assertThat(categoryOf("You can cancel from your account page."))
        .isEqualTo(Category.CANCELLATION);
    assertThat(categoryOf("We may increase our prices at any time."))
        .isEqualTo(Category.PRICE_CHANGES);
    assertThat(categoryOf("We share your data with third parties."))
        .isEqualTo(Category.DATA_SHARING);
    assertThat(categoryOf("Any dispute goes to binding arbitration."))
        .isEqualTo(Category.ARBITRATION);
    assertThat(categoryOf("We will not be liable for any damages.")).isEqualTo(Category.LIABILITY);
  }

  private Category categoryOf(String text) {
    List<Prediction> predictions = classifier.predict(clause(text, 0));
    assertThat(predictions).hasSize(1);
    return predictions.get(0).category();
  }

  @Test
  void aClauseCanHaveMoreThanOneCategory() {
    List<Prediction> predictions =
        classifier.predict(clause("It renews automatically; you may cancel at any time.", 0));
    assertThat(predictions)
        .extracting(Prediction::category)
        .containsExactlyInAnyOrder(Category.AUTO_RENEWAL, Category.CANCELLATION);
  }

  @Test
  void aClauseWithoutRiskPhrasesHasNoPredictions() {
    assertThat(classifier.predict(clause("Welcome to our website, we are glad you are here.", 0)))
        .isEmpty();
  }

  @Test
  void evidenceIsTheSentenceAndUsesDocumentOffsets() {
    String text = "Intro text here. Any dispute is resolved by binding arbitration. More text.";
    int start = 100;
    Prediction p = classifier.predict(clause(text, start)).get(0);

    assertThat(text.substring(p.evidenceStart() - start, p.evidenceEnd() - start))
        .isEqualTo("Any dispute is resolved by binding arbitration.");
  }

  @Test
  void moreMatchingPhrasesMeanMoreConfidence() {
    assertThat(KeywordClauseClassifier.confidence(1)).isEqualTo(0.60);
    assertThat(KeywordClauseClassifier.confidence(2)).isEqualTo(0.75);
    assertThat(KeywordClauseClassifier.confidence(3)).isEqualTo(0.90);
    assertThat(KeywordClauseClassifier.confidence(5)).isEqualTo(0.90);
  }
}

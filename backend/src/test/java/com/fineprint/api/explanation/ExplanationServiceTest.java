package com.fineprint.api.explanation;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.fineprint.api.analysis.Finding;
import com.fineprint.api.scoring.Category;
import com.fineprint.api.scoring.Severity;
import java.util.List;
import org.junit.jupiter.api.Test;

class ExplanationServiceTest {

  private final ExplanationRepository repository = mock(ExplanationRepository.class);
  private final ExplanationService service = new ExplanationService(repository);

  private static Explanation template(Category category, Severity severity) {
    return new Explanation(category, severity, "en", "ur", false);
  }

  private static Finding finding(Category category, Severity severity) {
    return new Finding(category, severity, 0.6, 0, 0, 1, "x", List.of(), List.of(), true);
  }

  @Test
  void returnsEachNeededTemplateOnce() {
    Explanation wanted = template(Category.LIABILITY, Severity.HIGH);
    when(repository.findAll())
        .thenReturn(List.of(wanted, template(Category.LIABILITY, Severity.LOW)));
    Finding high = finding(Category.LIABILITY, Severity.HIGH);

    assertThat(service.forFindings(List.of(high, high))).containsExactly(wanted);
  }

  @Test
  void returnsNothingWhenThereAreNoFindings() {
    assertThat(service.forFindings(List.of())).isEmpty();
  }
}

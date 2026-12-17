package com.fineprint.api.ingestion;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.nio.charset.StandardCharsets;
import org.junit.jupiter.api.Test;
import org.springframework.util.unit.DataSize;

class PdfTextExtractorTest {

  private final PdfTextExtractor extractor =
      new PdfTextExtractor(new IngestionProperties(DataSize.ofMegabytes(5), 2, 200_000, 100));

  @Test
  void extractsTextAndPageCount() {
    byte[] pdf = PdfFixtures.pdf("We may change these terms at any time.", "Second page text.");

    PdfTextExtractor.ExtractedPdf result = extractor.extract(pdf);

    assertThat(result.pageCount()).isEqualTo(2);
    assertThat(result.text()).contains("We may change these terms at any time.");
    assertThat(result.text()).contains("Second page text.");
  }

  @Test
  void returnsEmptyTextForAPdfWithoutATextLayer() {
    PdfTextExtractor.ExtractedPdf result = extractor.extract(PdfFixtures.blankPdf());

    assertThat(result.text()).isBlank();
  }

  @Test
  void rejectsBytesThatAreNotAPdf() {
    byte[] notPdf = "just some text".getBytes(StandardCharsets.UTF_8);

    assertThatThrownBy(() -> extractor.extract(notPdf))
        .isInstanceOf(IngestionExceptions.InvalidPdf.class);
  }

  @Test
  void rejectsADamagedPdfWithoutLeakingItsContent() {
    byte[] damaged = "%PDF-1.7 secret-marker garbage".getBytes(StandardCharsets.ISO_8859_1);

    assertThatThrownBy(() -> extractor.extract(damaged))
        .isInstanceOf(IngestionExceptions.InvalidPdf.class)
        .hasMessageNotContaining("secret-marker");
  }

  @Test
  void rejectsTooManyPages() {
    byte[] pdf = PdfFixtures.pdf("one", "two", "three");

    assertThatThrownBy(() -> extractor.extract(pdf))
        .isInstanceOf(IngestionExceptions.TooManyPages.class);
  }
}

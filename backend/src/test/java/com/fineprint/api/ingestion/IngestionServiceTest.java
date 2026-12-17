package com.fineprint.api.ingestion;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.nio.charset.StandardCharsets;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.util.unit.DataSize;

class IngestionServiceTest {

  private static final IngestionProperties PROPS =
      new IngestionProperties(DataSize.ofKilobytes(64), 100, 5_000, 100);

  private final IngestionService service = new IngestionService(PROPS, new PdfTextExtractor(PROPS));

  static Stream<Arguments> sampleDocuments() {
    return Stream.of(
        Arguments.of(
            "social media terms",
            """
        1. Your content. You keep ownership of what you post. By posting, you grant us a worldwide, perpetual, irrevocable, royalty-free licence to use, copy, modify and distribute your content in any media, including for advertising.
        2. Arbitration. Any dispute will be resolved only by binding arbitration. You waive your right to a jury trial and to join a class action.
        3. Termination. We may suspend or delete your account at any time, for any reason, without notice or refund.
        4. Changes. We may change these terms whenever we like. Continued use of the service means you accept the new terms. We are not required to notify you, e.g. by email, of changes.
        """,
            "binding arbitration"),
        Arguments.of(
            "software subscription",
            """
        Subscription and renewal
        Your subscription renews automatically each year at the then-current price unless you cancel at least 30 days before the renewal date. Fees are non-refundable.
        Liability
        To the maximum extent permitted by law, Acme Inc. will not be liable for any indirect or consequential damages. Our total liability is limited to the fees you paid in the last month.
        Data
        We may share your usage data with our affiliates and trusted partners for marketing purposes. You may opt out by writing to privacy@example.com.
        """,
            "renews automatically"),
        Arguments.of(
            "app privacy policy",
            """
        (a) We collect your precise location, contacts, device identifiers and browsing history, even when the app is closed.
        (b) We sell or share this information with advertising networks and data brokers.
        (c) We keep your data for as long as we think necessary. You can ask us to delete it, but we may refuse.
        (d) If we are acquired, your data may be transferred to the new owner without further consent.
        """,
            "data brokers"),
        Arguments.of(
            "gym membership",
            """
        Membership Agreement
        This agreement lasts twelve months and then continues month to month. To cancel you must send a signed letter by registered post to our head office. Cancellation takes effect after a 60-day notice period.
        You are responsible for all injuries and losses arising from use of the facilities, including those caused by our negligence. You agree to indemnify the club against all claims.
        Fees may be increased at any time. Late payments incur a charge of 15% per month.
        """,
            "indemnify"),
        Arguments.of(
            "rental lease",
            """
        1.1 The tenant shall pay rent on the first day of each month. A late fee of $50 applies after the 3rd day.
        1.2 The landlord may enter the premises at any time without notice. The tenant waives any claim for invasion of privacy.
        1.3 The security deposit is non-refundable. The landlord may deduct for normal wear and tear, as determined by the landlord in its sole discretion.
        1.4 The tenant must give 90 days written notice before moving out. Failure to do so forfeits the deposit.
        """,
            "non-refundable"));
  }

  @ParameterizedTest(name = "{0}")
  @MethodSource("sampleDocuments")
  void aSamplePdfGivesSensibleClauses(String name, String text, String expectedSnippet) {
    MockMultipartFile file =
        new MockMultipartFile("file", "sample.pdf", "application/pdf", PdfFixtures.pdf(text));

    IngestedDocument document = service.fromFile(file);

    assertThat(document.sourceType()).isEqualTo(SourceType.PDF);
    assertThat(document.pageCount()).isEqualTo(1);
    assertThat(document.clauses()).hasSizeGreaterThanOrEqualTo(3);
    assertThat(document.clauses()).anyMatch(c -> c.text().contains(expectedSnippet));
    for (Clause clause : document.clauses()) {
      assertThat(document.text().substring(clause.startOffset(), clause.endOffset()))
          .isEqualTo(clause.text());
      assertThat(clause.text()).isEqualTo(clause.text().strip());
    }
  }

  @Test
  void pastedTextGivesTheSameResultAsTheNormalisedText() {
    IngestedDocument document =
        service.fromText(
            "1. Fees. You must pay all fees on time.\n2. Refunds. Fees are never refundable once paid by you.\n"
                .repeat(3));

    assertThat(document.sourceType()).isEqualTo(SourceType.TEXT);
    assertThat(document.pageCount()).isNull();
    assertThat(document.textHash()).hasSize(64);
    assertThat(document.clauses()).hasSize(6);
  }

  @Test
  void theHashIgnoresWhitespaceDifferences() {
    String base = "Alpha beta gamma delta epsilon zeta eta theta iota kappa. ".repeat(4);

    String first = service.fromText(base).textHash();
    String second = service.fromText("  " + base.replace(" ", "  ") + "\n\n").textHash();

    assertThat(second).isEqualTo(first);
  }

  @Test
  void rejectsBlankTextAndTooShortText() {
    assertThatThrownBy(() -> service.fromText("   "))
        .isInstanceOf(IngestionExceptions.EmptyInput.class);
    assertThatThrownBy(() -> service.fromText("Too short."))
        .isInstanceOf(IngestionExceptions.NoReadableText.class);
  }

  @Test
  void rejectsTextOverTheLimit() {
    String huge = "word ".repeat(1_500);

    assertThatThrownBy(() -> service.fromText(huge))
        .isInstanceOf(IngestionExceptions.TextTooLong.class);
  }

  @Test
  void rejectsFilesThatAreNotPdfs() {
    MockMultipartFile wrongType =
        new MockMultipartFile(
            "file", "a.txt", "text/plain", "hello".getBytes(StandardCharsets.UTF_8));
    MockMultipartFile fakePdf =
        new MockMultipartFile(
            "file",
            "a.pdf",
            "application/pdf",
            "not really a pdf".getBytes(StandardCharsets.UTF_8));

    assertThatThrownBy(() -> service.fromFile(wrongType))
        .isInstanceOf(IngestionExceptions.UnsupportedFileType.class);
    assertThatThrownBy(() -> service.fromFile(fakePdf))
        .isInstanceOf(IngestionExceptions.InvalidPdf.class);
  }

  @Test
  void rejectsEmptyAndOversizedFiles() {
    MockMultipartFile empty =
        new MockMultipartFile("file", "a.pdf", "application/pdf", new byte[0]);
    MockMultipartFile big =
        new MockMultipartFile("file", "a.pdf", "application/pdf", new byte[70 * 1024]);

    assertThatThrownBy(() -> service.fromFile(empty))
        .isInstanceOf(IngestionExceptions.EmptyInput.class);
    assertThatThrownBy(() -> service.fromFile(big))
        .isInstanceOf(IngestionExceptions.FileTooLarge.class);
  }

  @Test
  void rejectsAScannedPdfWithNoTextLayer() {
    MockMultipartFile scanned =
        new MockMultipartFile("file", "scan.pdf", "application/pdf", PdfFixtures.blankPdf());

    assertThatThrownBy(() -> service.fromFile(scanned))
        .isInstanceOf(IngestionExceptions.NoReadableText.class)
        .hasMessageContaining("Scanned");
  }
}

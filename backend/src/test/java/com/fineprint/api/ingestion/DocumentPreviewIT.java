package com.fineprint.api.ingestion;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.greaterThan;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fineprint.api.IntegrationTest;
import java.nio.charset.StandardCharsets;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockMultipartHttpServletRequestBuilder;

@IntegrationTest
@ExtendWith(OutputCaptureExtension.class)
class DocumentPreviewIT {

  private static final String URL = "/api/v1/documents/preview";
  private static final String TERMS =
      "1. Arbitration. Any dispute will be resolved only by binding arbitration.\\n"
          + "2. Termination. We may suspend your account at any time, for any reason, without notice.\\n"
          + "3. Changes. We may change these terms whenever we like and you accept them by using the service.";

  @Autowired MockMvc mvc;

  private static String json(String escapedText) {
    return "{\"text\":\"" + escapedText + "\"}";
  }

  private static MockMultipartHttpServletRequestBuilder upload(
      String name, String contentType, byte[] bytes) {
    return multipart(URL).file(new MockMultipartFile("file", name, contentType, bytes));
  }

  @Test
  void anonymousUserCanPreviewPastedText() throws Exception {
    mvc.perform(post(URL).contentType(MediaType.APPLICATION_JSON).content(json(TERMS)))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.sourceType").value("TEXT"))
        .andExpect(jsonPath("$.textHash").isString())
        .andExpect(jsonPath("$.clauses.length()").value(3))
        .andExpect(jsonPath("$.clauses[0].position").value(0))
        .andExpect(jsonPath("$.clauses[0].startOffset").value(0))
        .andExpect(jsonPath("$.characterCount").value(greaterThan(100)));
  }

  @Test
  void anonymousUserCanPreviewAPdf() throws Exception {
    byte[] pdf =
        PdfFixtures.pdf(
            TERMS.replace("\\n", "\n")
                + "\nYou are responsible for all losses and agree to indemnify us against every claim.");

    mvc.perform(upload("terms.pdf", "application/pdf", pdf))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.sourceType").value("PDF"))
        .andExpect(jsonPath("$.pageCount").value(1))
        .andExpect(jsonPath("$.clauses.length()").value(greaterThan(2)));
  }

  @Test
  void aStaleLoginCookieDoesNotBreakTheAnonymousEndpoint() throws Exception {
    mvc.perform(
            post(URL)
                .cookie(new jakarta.servlet.http.Cookie("access_token", "expired.or.garbage"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(json(TERMS)))
        .andExpect(status().isOk());
  }

  @Test
  void rejectsAFileThatIsNotAPdf() throws Exception {
    mvc.perform(upload("notes.txt", "text/plain", "hello".getBytes(StandardCharsets.UTF_8)))
        .andExpect(status().is(415))
        .andExpect(jsonPath("$.detail").value("Only PDF files are supported"));
  }

  @Test
  void rejectsATextFileThatClaimsToBeAPdf() throws Exception {
    mvc.perform(
            upload("fake.pdf", "application/pdf", "plain text".getBytes(StandardCharsets.UTF_8)))
        .andExpect(status().is(422));
  }

  @Test
  void rejectsAnEmptyUploadAndBlankText() throws Exception {
    mvc.perform(upload("empty.pdf", "application/pdf", new byte[0]))
        .andExpect(status().isBadRequest());
    mvc.perform(post(URL).contentType(MediaType.APPLICATION_JSON).content(json("   ")))
        .andExpect(status().isBadRequest());
  }

  @Test
  void rejectsTextThatIsTooShortOrTooLong() throws Exception {
    mvc.perform(post(URL).contentType(MediaType.APPLICATION_JSON).content(json("Too short.")))
        .andExpect(status().is(422));
    mvc.perform(
            post(URL).contentType(MediaType.APPLICATION_JSON).content(json("word ".repeat(40_100))))
        .andExpect(status().is(413));
  }

  @Test
  void rejectsAScannedPdf() throws Exception {
    mvc.perform(upload("scan.pdf", "application/pdf", PdfFixtures.blankPdf()))
        .andExpect(status().is(422));
  }

  @Test
  void documentTextNeverReachesTheLogs(CapturedOutput output) throws Exception {
    String marker = "zebra-marker-7f3a";
    String text =
        TERMS + "\\n4. Secret. The code word is " + marker + " and nobody else may know it.";

    mvc.perform(post(URL).contentType(MediaType.APPLICATION_JSON).content(json(text)))
        .andExpect(status().isOk());
    mvc.perform(
            post(URL).contentType(MediaType.APPLICATION_JSON).content(json("Too short " + marker)))
        .andExpect(status().is(422));

    assertThat(output.getAll()).doesNotContain(marker);
  }
}

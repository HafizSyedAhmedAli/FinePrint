package com.fineprint.api.scoring;

import static org.hamcrest.Matchers.greaterThan;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fineprint.api.IntegrationTest;
import com.fineprint.api.ingestion.PdfFixtures;
import java.nio.charset.StandardCharsets;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;

@IntegrationTest
class AnalysisControllerIT {

  private static final String URL = "/api/v1/analyses";
  private static final String TERMS =
      "1. Renewal. Your subscription renews automatically every month until it ends.\\n\\n"
          + "2. Arbitration. Any dispute will be resolved only by binding arbitration. "
          + "You waive your right to a jury trial and to join a class action.\\n\\n"
          + "3. Data. We sell your personal information to advertisers.";

  @Autowired MockMvc mvc;

  private static String json(String escapedText) {
    return "{\"text\":\"" + escapedText + "\"}";
  }

  @Test
  void anonymousUserGetsAScoreAndFindingsWithEvidence() throws Exception {
    mvc.perform(post(URL).contentType(MediaType.APPLICATION_JSON).content(json(TERMS)))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.score").value(9))
        .andExpect(jsonPath("$.scoreScale").value("1 = lowest risk, 10 = highest risk"))
        .andExpect(jsonPath("$.findings.length()").value(3))
        .andExpect(jsonPath("$.findings[0].category").value("AUTO_RENEWAL"))
        .andExpect(jsonPath("$.findings[0].severity").value("HIGH"))
        .andExpect(jsonPath("$.findings[0].evidenceText").isNotEmpty())
        .andExpect(jsonPath("$.findings[0].reasons").isArray())
        .andExpect(jsonPath("$.classifier.trainedModel").value(false))
        .andExpect(jsonPath("$.rulesetVersion").value("rules-1"))
        .andExpect(jsonPath("$.disclaimer").isString())
        .andExpect(jsonPath("$.explanations.length()").value(3))
        .andExpect(jsonPath("$.explanations[0].textEn").isNotEmpty())
        .andExpect(jsonPath("$.explanations[0].textUr").isNotEmpty())
        .andExpect(jsonPath("$.explanations[0].reviewed").value(false));
  }

  @Test
  void analysesAPdfUpload() throws Exception {
    byte[] pdf = PdfFixtures.pdf(TERMS.replace("\\n", "\n"));

    mvc.perform(
            multipart(URL).file(new MockMultipartFile("file", "terms.pdf", "application/pdf", pdf)))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.sourceType").value("PDF"))
        .andExpect(jsonPath("$.pageCount").value(1))
        .andExpect(jsonPath("$.score").value(greaterThan(1)))
        .andExpect(jsonPath("$.findings.length()").value(greaterThan(0)));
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
  void rejectsBlankTextAndEmptyUploads() throws Exception {
    mvc.perform(post(URL).contentType(MediaType.APPLICATION_JSON).content(json("   ")))
        .andExpect(status().isBadRequest());
    mvc.perform(
            multipart(URL)
                .file(new MockMultipartFile("file", "empty.pdf", "application/pdf", new byte[0])))
        .andExpect(status().isBadRequest());
  }

  @Test
  void rejectsFilesThatAreNotPdfs() throws Exception {
    mvc.perform(
            multipart(URL)
                .file(
                    new MockMultipartFile(
                        "file",
                        "notes.txt",
                        "text/plain",
                        "hello".getBytes(StandardCharsets.UTF_8))))
        .andExpect(status().is(415));
  }
}

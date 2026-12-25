package com.fineprint.api.library;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.hasItem;
import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fineprint.api.IntegrationTest;
import com.fineprint.api.crypto.CryptoProperties;
import com.fineprint.api.crypto.FieldCipher;
import com.fineprint.api.user.Role;
import com.fineprint.api.user.User;
import com.fineprint.api.user.UserRepository;
import com.jayway.jsonpath.JsonPath;
import jakarta.servlet.http.Cookie;
import java.time.Instant;
import java.util.Base64;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;

/**
 * Rows saved with another encryption key (for example by an earlier setup) cannot be read. They
 * must not break the library, the export or deleting: only that row is marked and left closed.
 */
@IntegrationTest
class UnreadableRowsIT {

  private static final String URL = "/api/v1/me/analyses";
  private static final String PASSWORD = "correct-horse-battery";
  private static final String BODY =
      "{\"title\":\"Readable terms\",\"sourceType\":\"TEXT\",\"text\":\""
          + "Your subscription renews automatically every month until it ends. "
          + "We sell your personal information to advertisers.\"}";

  /** A key other than the one the application runs with. */
  private static final String OTHER_KEY =
      Base64.getEncoder().encodeToString("another-key-of-32-bytes-01234567".getBytes());

  private final FieldCipher otherCipher = new FieldCipher(new CryptoProperties(OTHER_KEY));

  @Autowired MockMvc mvc;
  @Autowired UserRepository users;
  @Autowired PasswordEncoder encoder;
  @Autowired JdbcClient jdbc;

  @Test
  void theListStillLoadsAndMarksTheUnreadableRow() throws Exception {
    User user = newUser();
    Cookie owner = login(user.getEmail());
    String good = save(owner);
    UUID bad = insertUnreadable(user);

    mvc.perform(get(URL).cookie(owner))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.total").value(2))
        .andExpect(jsonPath("$.items[?(@.readable == false)].id").value(hasItem(bad.toString())))
        .andExpect(jsonPath("$.items[?(@.readable == false)].title").value(hasItem("")))
        .andExpect(jsonPath("$.items[?(@.readable == true)].id").value(hasItem(good)))
        .andExpect(
            jsonPath("$.items[?(@.readable == true)].title").value(hasItem("Readable terms")));
  }

  @Test
  void openingAnUnreadableAnalysisSaysSoInsteadOfFailing() throws Exception {
    User user = newUser();
    Cookie owner = login(user.getEmail());
    UUID bad = insertUnreadable(user);

    mvc.perform(get(URL + "/" + bad).cookie(owner))
        .andExpect(status().isConflict())
        .andExpect(jsonPath("$.detail").value(containsString("cannot be opened")));
    mvc.perform(get(URL + "/" + bad + "/report.json").cookie(owner))
        .andExpect(status().isConflict());
  }

  @Test
  void theOtherAnalysesStillOpen() throws Exception {
    User user = newUser();
    Cookie owner = login(user.getEmail());
    String good = save(owner);
    insertUnreadable(user);

    mvc.perform(get(URL + "/" + good).cookie(owner))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.summary.readable").value(true))
        .andExpect(jsonPath("$.summary.title").value("Readable terms"))
        .andExpect(jsonPath("$.findings.length()").value(2));
  }

  @Test
  void theExportStillWorksAndListsTheUnreadableRowWithoutText() throws Exception {
    User user = newUser();
    Cookie owner = login(user.getEmail());
    save(owner);
    insertUnreadable(user);

    String body =
        mvc.perform(get("/api/v1/me/export").cookie(owner))
            .andExpect(status().isOk())
            .andReturn()
            .getResponse()
            .getContentAsString();

    List<Boolean> readable = JsonPath.read(body, "$.analyses[*].summary.readable");
    List<Object> unreadableFindings =
        JsonPath.read(body, "$.analyses[?(@.summary.readable == false)].findings[*]");
    List<Object> readableFindings =
        JsonPath.read(body, "$.analyses[?(@.summary.readable == true)].findings[*]");
    assertThat(readable).containsExactlyInAnyOrder(true, false);
    assertThat(unreadableFindings).isEmpty();
    assertThat(readableFindings).hasSize(2);
  }

  @Test
  void anUnreadableAnalysisCanStillBeDeleted() throws Exception {
    User user = newUser();
    Cookie owner = login(user.getEmail());
    save(owner);
    UUID bad = insertUnreadable(user);

    mvc.perform(delete(URL + "/" + bad).cookie(owner)).andExpect(status().isNoContent());

    mvc.perform(get(URL).cookie(owner))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.total").value(1))
        .andExpect(jsonPath("$.items[0].readable").value(true));
    assertThat(
            jdbc.sql("SELECT count(*) FROM findings WHERE analysis_id = ?")
                .param(bad)
                .query(Long.class)
                .single())
        .isZero();
  }

  /** A saved analysis whose title and evidence were encrypted with {@link #OTHER_KEY}. */
  private UUID insertUnreadable(User user) {
    UUID id = UUID.randomUUID();
    jdbc.sql(
            "INSERT INTO analyses (id, user_id, title, source_type, text_hash, classifier_version,"
                + " ruleset_version, score) VALUES (?, ?, ?, 'TEXT', 'h', 'c-1', 'r-1', 7)")
        .params(id, user.getId(), otherCipher.encrypt("Old secret title", id.toString()))
        .update();
    jdbc.sql(
            "INSERT INTO findings (analysis_id, category, severity, confidence, clause_position,"
                + " evidence_start, evidence_end, evidence_text, reasons, safeguards,"
                + " counted_in_score) VALUES (?, 'AUTO_RENEWAL', 'HIGH', 0.6, 0, 0, 20, ?,"
                + " 'AUTO_RENEWS', '', true)")
        .params(id, otherCipher.encrypt("It renews automatically.", id.toString()))
        .update();
    return id;
  }

  private String save(Cookie cookie) throws Exception {
    String response =
        mvc.perform(post(URL).cookie(cookie).contentType(APPLICATION_JSON).content(BODY))
            .andExpect(status().isCreated())
            .andReturn()
            .getResponse()
            .getContentAsString();
    return JsonPath.read(response, "$.id");
  }

  private User newUser() {
    String email = "unreadable-" + UUID.randomUUID() + "@example.com";
    return users.save(User.create(email, encoder.encode(PASSWORD), Role.USER, Instant.now()));
  }

  private Cookie login(String email) throws Exception {
    return mvc.perform(
            post("/api/v1/auth/login")
                .contentType(APPLICATION_JSON)
                .content("{\"email\":\"" + email + "\",\"password\":\"" + PASSWORD + "\"}"))
        .andExpect(status().isOk())
        .andReturn()
        .getResponse()
        .getCookie("access_token");
  }
}

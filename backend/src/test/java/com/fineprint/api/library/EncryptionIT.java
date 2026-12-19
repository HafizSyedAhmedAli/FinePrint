package com.fineprint.api.library;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fineprint.api.IntegrationTest;
import com.fineprint.api.user.Role;
import com.fineprint.api.user.User;
import com.fineprint.api.user.UserRepository;
import com.jayway.jsonpath.JsonPath;
import jakarta.servlet.http.Cookie;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;

/** What reaches the database is unreadable, while the owner still sees the normal text. */
@IntegrationTest
class EncryptionIT {

  private static final String URL = "/api/v1/me/analyses";
  private static final String PASSWORD = "correct-horse-battery";
  private static final String TITLE = "Gym contract zebra-title-4d2";
  private static final String BODY =
      "{\"title\":\""
          + TITLE
          + "\",\"sourceType\":\"TEXT\",\"text\":\""
          + "Your subscription renews automatically every month until it ends. "
          + "We sell your personal information to advertisers.\"}";

  @Autowired MockMvc mvc;
  @Autowired UserRepository users;
  @Autowired PasswordEncoder encoder;
  @Autowired JdbcClient jdbc;

  @Test
  void titleAndEvidenceAreEncryptedInTheDatabase() throws Exception {
    Cookie owner = signIn();
    String id = save(owner);
    UUID uuid = UUID.fromString(id);

    String storedTitle =
        jdbc.sql("SELECT title FROM analyses WHERE id = ?")
            .param(uuid)
            .query(String.class)
            .single();
    List<String> storedEvidence =
        jdbc.sql("SELECT evidence_text FROM findings WHERE analysis_id = ?")
            .param(uuid)
            .query(String.class)
            .list();

    assertThat(storedTitle).startsWith("enc:v1:").doesNotContain("zebra-title-4d2");
    assertThat(storedEvidence).isNotEmpty();
    assertThat(storedEvidence)
        .allSatisfy(e -> assertThat(e).startsWith("enc:v1:").doesNotContain("advertisers"));
  }

  @Test
  void theOwnerStillSeesPlainText() throws Exception {
    Cookie owner = signIn();
    String id = save(owner);

    mvc.perform(get(URL).cookie(owner))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.items[0].title").value(TITLE));
    mvc.perform(get(URL + "/" + id).cookie(owner))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.summary.title").value(TITLE))
        .andExpect(
            jsonPath("$.findings[?(@.category=='DATA_SHARING')].evidenceText")
                .value(
                    org.hamcrest.Matchers.contains(
                        "We sell your personal information to advertisers.")));
  }

  @Test
  void rowsSavedBeforeEncryptionAreStillReadable() throws Exception {
    User user = newUser();
    Cookie owner = login(user.getEmail());
    UUID id = UUID.randomUUID();
    jdbc.sql(
            "INSERT INTO analyses (id, user_id, title, source_type, text_hash, classifier_version,"
                + " ruleset_version, score) VALUES (?, ?, 'Old title', 'TEXT', 'h', 'c-1', 'r-1', 4)")
        .params(id, user.getId())
        .update();

    mvc.perform(get(URL + "/" + id).cookie(owner))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.summary.title").value("Old title"));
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
    String email = "enc-" + UUID.randomUUID() + "@example.com";
    return users.save(User.create(email, encoder.encode(PASSWORD), Role.USER, Instant.now()));
  }

  private Cookie signIn() throws Exception {
    return login(newUser().getEmail());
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

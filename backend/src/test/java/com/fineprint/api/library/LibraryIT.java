package com.fineprint.api.library;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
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
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;

@IntegrationTest
class LibraryIT {

  private static final String URL = "/api/v1/me/analyses";
  private static final String PASSWORD = "correct-horse-battery";
  private static final String BODY =
      "{\"title\":\"Terms\",\"sourceType\":\"TEXT\",\"text\":\""
          + "Your subscription renews automatically every month until it ends. "
          + "We sell your personal information to advertisers.\"}";

  @Autowired MockMvc mvc;
  @Autowired UserRepository users;
  @Autowired PasswordEncoder encoder;
  @Autowired JdbcClient jdbc;

  @Test
  void ownerCanSaveListAndOpen() throws Exception {
    Cookie owner = signIn();
    String id = save(owner);

    mvc.perform(get(URL).cookie(owner))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.total").value(1))
        .andExpect(jsonPath("$.items[0].title").value("Terms"));
    mvc.perform(get(URL + "/" + id).cookie(owner))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.findings.length()").value(2))
        .andExpect(jsonPath("$.explanations.length()").value(2));
  }

  @Test
  void anotherUserCannotOpenOrDeleteIt() throws Exception {
    String id = save(signIn());
    Cookie stranger = signIn();

    mvc.perform(get(URL + "/" + id).cookie(stranger)).andExpect(status().isNotFound());
    mvc.perform(delete(URL + "/" + id).cookie(stranger)).andExpect(status().isNotFound());
    mvc.perform(get(URL).cookie(stranger)).andExpect(jsonPath("$.total").value(0));
  }

  @Test
  void deletingAlsoRemovesTheFindings() throws Exception {
    Cookie owner = signIn();
    String id = save(owner);

    mvc.perform(delete(URL + "/" + id).cookie(owner)).andExpect(status().isNoContent());

    assertThat(findingsOf(id)).isZero();
  }

  @Test
  void deleteMyDataLeavesOtherUsersAlone() throws Exception {
    Cookie owner = signIn();
    Cookie other = signIn();
    String id = save(owner);
    save(other);

    mvc.perform(delete("/api/v1/me/data").cookie(owner)).andExpect(status().isNoContent());

    assertThat(findingsOf(id)).isZero();
    mvc.perform(get(URL).cookie(other)).andExpect(jsonPath("$.total").value(1));
  }

  @Test
  void anonymousUsersCannotUseTheLibrary() throws Exception {
    mvc.perform(get(URL)).andExpect(status().isUnauthorized());
    mvc.perform(post(URL).contentType(APPLICATION_JSON).content(BODY))
        .andExpect(status().isUnauthorized());
  }

  private long findingsOf(String analysisId) {
    return jdbc.sql("SELECT count(*) FROM findings WHERE analysis_id = ?")
        .param(UUID.fromString(analysisId))
        .query(Long.class)
        .single();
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

  private Cookie signIn() throws Exception {
    String email = "lib-" + UUID.randomUUID() + "@example.com";
    users.save(User.create(email, encoder.encode(PASSWORD), Role.USER, Instant.now()));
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

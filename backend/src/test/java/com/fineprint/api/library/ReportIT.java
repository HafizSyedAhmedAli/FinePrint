package com.fineprint.api.library;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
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
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;

@IntegrationTest
class ReportIT {

  private static final String URL = "/api/v1/me/analyses";
  private static final String PASSWORD = "correct-horse-battery";
  private static final String BODY =
      "{\"title\":\"Terms\",\"sourceType\":\"TEXT\",\"text\":\""
          + "Your subscription renews automatically every month until it ends. "
          + "We sell your personal information to advertisers.\"}";

  @Autowired MockMvc mvc;
  @Autowired UserRepository users;
  @Autowired PasswordEncoder encoder;

  @Test
  void ownerDownloadsAReportWithVersionsAndDisclaimer() throws Exception {
    Cookie owner = signIn();
    String id = save(owner);

    mvc.perform(get(URL + "/" + id + "/report.json").cookie(owner))
        .andExpect(status().isOk())
        .andExpect(header().string("Content-Disposition", containsString("attachment")))
        .andExpect(jsonPath("$.summary.classifierVersion").value("keyword-standin-1"))
        .andExpect(jsonPath("$.summary.rulesetVersion").value("rules-1"))
        .andExpect(jsonPath("$.disclaimer").isNotEmpty())
        .andExpect(jsonPath("$.findings.length()").value(2))
        .andExpect(jsonPath("$.explanations.length()").value(2));
  }

  @Test
  void anotherUserCannotDownloadTheReport() throws Exception {
    String id = save(signIn());

    mvc.perform(get(URL + "/" + id + "/report.json").cookie(signIn()))
        .andExpect(status().isNotFound());
  }

  @Test
  void exportHoldsOnlyTheCallersData() throws Exception {
    Cookie owner = signIn();
    save(owner);
    save(owner);
    save(signIn());

    mvc.perform(get("/api/v1/me/export").cookie(owner))
        .andExpect(status().isOk())
        .andExpect(header().string("Content-Disposition", containsString("fineprint-export.json")))
        .andExpect(jsonPath("$.email").isNotEmpty())
        .andExpect(jsonPath("$.exportedAt").isNotEmpty())
        .andExpect(jsonPath("$.analyses.length()").value(2));
  }

  @Test
  void anonymousUsersCannotDownloadAnything() throws Exception {
    mvc.perform(get("/api/v1/me/export")).andExpect(status().isUnauthorized());
    mvc.perform(get(URL + "/" + UUID.randomUUID() + "/report.json"))
        .andExpect(status().isUnauthorized());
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
    String email = "rep-" + UUID.randomUUID() + "@example.com";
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

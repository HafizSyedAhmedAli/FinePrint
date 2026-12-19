package com.fineprint.api.hardening;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fineprint.api.IntegrationTest;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

/** The limiter is off in the dev profile, so this test switches it on with small limits. */
@IntegrationTest
@TestPropertySource(
    properties = {
      "app.rate-limit.enabled=true",
      "app.rate-limit.analysis-limit=2",
      "app.rate-limit.auth-limit=2"
    })
class RateLimitIT {

  private static final String TEXT =
      "{\"text\":\"Any dispute will be resolved only by binding arbitration. "
          + "You waive your right to a jury trial and to join a class action in any court.\"}";
  private static final String LOGIN =
      "{\"email\":\"nobody@example.com\",\"password\":\"wrong-password-123\"}";

  @Autowired MockMvc mvc;

  @Test
  void analysisRequestsAreRefusedAfterTheLimitWithRetryAfter() throws Exception {
    for (int i = 0; i < 2; i++) {
      mvc.perform(post("/api/v1/analyses").contentType(MediaType.APPLICATION_JSON).content(TEXT))
          .andExpect(status().isOk());
    }

    mvc.perform(post("/api/v1/analyses").contentType(MediaType.APPLICATION_JSON).content(TEXT))
        .andExpect(status().is(429))
        .andExpect(header().exists("Retry-After"))
        .andExpect(header().string("Content-Type", "application/problem+json"))
        .andExpect(jsonPath("$.status").value(429));
  }

  @Test
  void loginAttemptsAreRefusedAfterTheLimit() throws Exception {
    for (int i = 0; i < 2; i++) {
      mvc.perform(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON).content(LOGIN))
          .andExpect(status().is(401));
    }

    mvc.perform(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON).content(LOGIN))
        .andExpect(status().is(429));
  }

  @Test
  void aClientCannotEscapeTheLimitByInventingAForwardedAddress() throws Exception {
    for (int i = 0; i < 2; i++) {
      mvc.perform(
              post("/api/v1/documents/preview")
                  .header("X-Forwarded-For", "10.0.0." + i)
                  .contentType(MediaType.APPLICATION_JSON)
                  .content(TEXT))
          .andExpect(status().isOk());
    }

    mvc.perform(
            post("/api/v1/documents/preview")
                .header("X-Forwarded-For", "10.9.9.9")
                .contentType(MediaType.APPLICATION_JSON)
                .content(TEXT))
        .andExpect(status().is(429));
  }

  @Test
  void otherRequestsAreNotCounted() throws Exception {
    for (int i = 0; i < 5; i++) {
      mvc.perform(get("/actuator/health")).andExpect(status().isOk());
    }
  }
}

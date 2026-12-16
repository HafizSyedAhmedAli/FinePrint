package com.fineprint.api.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fineprint.api.IntegrationTest;
import com.fineprint.api.user.User;
import com.fineprint.api.user.UserRepository;
import java.util.Locale;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.web.servlet.MockMvc;

@IntegrationTest
class AuthRegistrationIT {

  private static final String PASSWORD = "correct-horse-battery";

  @Autowired MockMvc mvc;
  @Autowired UserRepository users;

  @Test
  void registerCreatesAUserWithNormalisedEmailAndHashedPassword() throws Exception {
    String email = "Reg-" + UUID.randomUUID() + "@Example.com";
    String normalised = email.toLowerCase(Locale.ROOT);

    mvc.perform(post("/api/v1/auth/register").contentType(APPLICATION_JSON).content(body(email)))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.email").value(normalised))
        .andExpect(jsonPath("$.role").value("USER"))
        .andExpect(jsonPath("$.password").doesNotExist())
        .andExpect(jsonPath("$.passwordHash").doesNotExist());

    User saved = users.findByEmail(normalised).orElseThrow();
    assertThat(saved.getPasswordHash()).startsWith("$2").isNotEqualTo(PASSWORD);
  }

  @Test
  void registeringTheSameEmailTwiceIsAConflictEvenWithDifferentCase() throws Exception {
    String email = "dup-" + UUID.randomUUID() + "@example.com";
    mvc.perform(post("/api/v1/auth/register").contentType(APPLICATION_JSON).content(body(email)))
        .andExpect(status().isCreated());

    mvc.perform(
            post("/api/v1/auth/register")
                .contentType(APPLICATION_JSON)
                .content(body(email.toUpperCase(Locale.ROOT))))
        .andExpect(status().isConflict())
        .andExpect(jsonPath("$.detail").value("Email already registered"));
  }

  @Test
  void invalidInputIsRejectedWithFieldErrors() throws Exception {
    mvc.perform(
            post("/api/v1/auth/register")
                .contentType(APPLICATION_JSON)
                .content("{\"email\":\"not-an-email\",\"password\":\"short\"}"))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.errors.email").exists())
        .andExpect(jsonPath("$.errors.password").exists());
  }

  private static String body(String email) {
    return "{\"email\":\"" + email + "\",\"password\":\"" + PASSWORD + "\"}";
  }
}

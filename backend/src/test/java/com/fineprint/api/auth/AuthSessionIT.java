package com.fineprint.api.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fineprint.api.IntegrationTest;
import com.fineprint.api.user.User;
import com.fineprint.api.user.UserRepository;
import jakarta.servlet.http.Cookie;
import java.time.Duration;
import java.time.Instant;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.ResultActions;

@IntegrationTest
class AuthSessionIT {

  private static final String PASSWORD = "correct-horse-battery";
  private static final String WRONG_PASSWORD = "wrong-password-123";

  @Autowired MockMvc mvc;
  @Autowired UserRepository users;
  @Autowired JwtService jwtService;
  @Autowired JdbcTemplate jdbc;

  @Test
  void loginSetsHttpOnlySameSiteStrictCookies() throws Exception {
    MvcResult result = loginOk(registeredEmail());

    Cookie access = result.getResponse().getCookie("access_token");
    Cookie refresh = result.getResponse().getCookie("refresh_token");

    assertThat(access).isNotNull();
    assertThat(access.isHttpOnly()).isTrue();
    assertThat(access.getAttribute("SameSite")).isEqualTo("Strict");
    assertThat(access.getPath()).isEqualTo("/");
    assertThat(refresh).isNotNull();
    assertThat(refresh.isHttpOnly()).isTrue();
    assertThat(refresh.getAttribute("SameSite")).isEqualTo("Strict");
    assertThat(refresh.getPath()).isEqualTo("/api/v1/auth");
  }

  @Test
  void meReturnsTheCurrentUserWhenTheAccessCookieIsPresent() throws Exception {
    String email = registeredEmail();
    Cookie access = loginOk(email).getResponse().getCookie("access_token");

    mvc.perform(get("/api/v1/me").cookie(access))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.email").value(email))
        .andExpect(jsonPath("$.role").value("USER"));
  }

  @Test
  void meRequiresAuthentication() throws Exception {
    mvc.perform(get("/api/v1/me")).andExpect(status().isUnauthorized());
  }

  @Test
  void anExpiredAccessCookieIsRejected() throws Exception {
    Cookie expired = expiredAccessCookieFor(registeredEmail());

    mvc.perform(get("/api/v1/me").cookie(expired)).andExpect(status().isUnauthorized());
  }

  @Test
  void wrongPasswordAndUnknownEmailLookTheSame() throws Exception {
    String email = registeredEmail();

    login(email, WRONG_PASSWORD)
        .andExpect(status().isUnauthorized())
        .andExpect(jsonPath("$.detail").value("Invalid email or password"));

    login("nobody-" + UUID.randomUUID() + "@example.com", WRONG_PASSWORD)
        .andExpect(status().isUnauthorized())
        .andExpect(jsonPath("$.detail").value("Invalid email or password"));
  }

  @Test
  void fiveWrongPasswordsLockTheAccountEvenForTheCorrectPassword() throws Exception {
    String email = registeredEmail();

    for (int i = 0; i < 5; i++) {
      login(email, WRONG_PASSWORD).andExpect(status().isUnauthorized());
    }

    login(email, PASSWORD)
        .andExpect(status().isTooManyRequests())
        .andExpect(header().exists("Retry-After"));
  }

  @Test
  void theLockEndsWhenTheLockTimeHasPassed() throws Exception {
    String email = registeredEmail();

    for (int i = 0; i < 5; i++) {
      login(email, WRONG_PASSWORD).andExpect(status().isUnauthorized());
    }

    login(email, PASSWORD).andExpect(status().isTooManyRequests());

    jdbc.update(
        "update users set locked_until = now() - interval '1 minute' where email = ?", email);

    login(email, PASSWORD).andExpect(status().isOk());
  }

  @Test
  void refreshRotatesTheRefreshToken() throws Exception {
    Cookie oldRefresh = loginOk(registeredEmail()).getResponse().getCookie("refresh_token");

    MvcResult refreshed = refresh(oldRefresh).andExpect(status().isNoContent()).andReturn();

    Cookie newRefresh = refreshed.getResponse().getCookie("refresh_token");

    assertThat(newRefresh).isNotNull();
    assertThat(newRefresh.getValue()).isNotEqualTo(oldRefresh.getValue());
    assertThat(refreshed.getResponse().getCookie("access_token")).isNotNull();
    refresh(oldRefresh).andExpect(status().isUnauthorized());
  }

  @Test
  void reusingARotatedRefreshTokenRevokesEveryTokenOfThatUser() throws Exception {
    Cookie first = loginOk(registeredEmail()).getResponse().getCookie("refresh_token");
    Cookie second =
        refresh(first)
            .andExpect(status().isNoContent())
            .andReturn()
            .getResponse()
            .getCookie("refresh_token");

    refresh(first).andExpect(status().isUnauthorized());
    refresh(second).andExpect(status().isUnauthorized());
  }

  @Test
  void refreshStillWorksWhenTheAccessCookieHasExpired() throws Exception {
    String email = registeredEmail();
    Cookie refreshCookie = loginOk(email).getResponse().getCookie("refresh_token");

    refresh(expiredAccessCookieFor(email), refreshCookie).andExpect(status().isNoContent());
  }

  @Test
  void refreshWithoutACookieIsUnauthorized() throws Exception {
    mvc.perform(post("/api/v1/auth/refresh")).andExpect(status().isUnauthorized());
  }

  @Test
  void logoutRevokesTheRefreshTokenAndClearsTheCookies() throws Exception {
    Cookie refreshCookie = loginOk(registeredEmail()).getResponse().getCookie("refresh_token");

    MvcResult result =
        mvc.perform(post("/api/v1/auth/logout").cookie(refreshCookie))
            .andExpect(status().isNoContent())
            .andReturn();

    assertThat(result.getResponse().getCookie("refresh_token").getMaxAge()).isZero();
    assertThat(result.getResponse().getCookie("access_token").getMaxAge()).isZero();
    refresh(refreshCookie).andExpect(status().isUnauthorized());
  }

  private String registeredEmail() throws Exception {
    String email = "user-" + UUID.randomUUID() + "@example.com";
    mvc.perform(
            post("/api/v1/auth/register")
                .contentType(APPLICATION_JSON)
                .content(credentials(email, PASSWORD)))
        .andExpect(status().isCreated());
    return email;
  }

  private ResultActions login(String email, String password) throws Exception {
    return mvc.perform(
        post("/api/v1/auth/login")
            .contentType(APPLICATION_JSON)
            .content(credentials(email, password)));
  }

  private MvcResult loginOk(String email) throws Exception {
    return login(email, PASSWORD).andExpect(status().isOk()).andReturn();
  }

  private ResultActions refresh(Cookie... cookies) throws Exception {
    return mvc.perform(post("/api/v1/auth/refresh").cookie(cookies));
  }

  private Cookie expiredAccessCookieFor(String email) {
    User user = users.findByEmail(email).orElseThrow();
    String token = jwtService.issueAccessToken(user, Instant.now().minus(Duration.ofHours(2)));
    return new Cookie("access_token", token);
  }

  private static String credentials(String email, String password) {
    return "{\"email\":\"" + email + "\",\"password\":\"" + password + "\"}";
  }
}

package com.fineprint.api.auth;

import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fineprint.api.IntegrationTest;
import com.fineprint.api.user.Role;
import com.fineprint.api.user.User;
import com.fineprint.api.user.UserRepository;
import jakarta.servlet.http.Cookie;
import java.time.Instant;
import java.util.Locale;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;

@IntegrationTest
class RoleAccessIT {

  private static final String PASSWORD = "correct-horse-battery";
  private static final String ADMIN_PROBE = "/api/v1/admin/probe";

  @Autowired MockMvc mvc;
  @Autowired UserRepository users;
  @Autowired PasswordEncoder encoder;

  @Test
  void anonymousUsersCannotReachAdminEndpoints() throws Exception {
    mvc.perform(get(ADMIN_PROBE)).andExpect(status().isUnauthorized());
  }

  @Test
  void plainUsersAreForbiddenFromAdminEndpoints() throws Exception {
    mvc.perform(get(ADMIN_PROBE).cookie(accessCookieFor(Role.USER)))
        .andExpect(status().isForbidden());
  }

  @Test
  void annotatorsAreForbiddenFromAdminEndpoints() throws Exception {
    mvc.perform(get(ADMIN_PROBE).cookie(accessCookieFor(Role.ANNOTATOR)))
        .andExpect(status().isForbidden());
  }

  @Test
  void adminsCanReachAdminEndpoints() throws Exception {
    mvc.perform(get(ADMIN_PROBE).cookie(accessCookieFor(Role.ADMIN)))
        .andExpect(status().isOk())
        .andExpect(content().string("admin-ok"));
  }

  @Test
  void theRoleInTheTokenIsReturnedByMe() throws Exception {
    mvc.perform(get("/api/v1/me").cookie(accessCookieFor(Role.ANNOTATOR)))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.role").value("ANNOTATOR"));
  }

  private Cookie accessCookieFor(Role role) throws Exception {
    String email = role.name().toLowerCase(Locale.ROOT) + "-" + UUID.randomUUID() + "@example.com";
    users.save(User.create(email, encoder.encode(PASSWORD), role, Instant.now()));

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

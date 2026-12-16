package com.fineprint.api.auth;

import com.fineprint.api.user.Role;
import com.fineprint.api.user.UserResponse;
import java.util.UUID;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/me")
public class MeController {

  /** Read straight from the verified token, so no database call is needed. */
  @GetMapping
  public UserResponse me(@AuthenticationPrincipal Jwt jwt) {
    return new UserResponse(
        UUID.fromString(jwt.getSubject()),
        jwt.getClaimAsString("email"),
        Role.valueOf(jwt.getClaimAsStringList("roles").get(0)));
  }
}

package com.fineprint.api.auth;

import java.time.Duration;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Component;

/**
 * Builds the two auth cookies. Both are httpOnly (JavaScript cannot read them) and SameSite=Strict
 * (never sent on cross-site requests). The refresh cookie is only sent to /api/v1/auth.
 */
@Component
class AuthCookies {

  static final String ACCESS = "access_token";
  static final String REFRESH = "refresh_token";
  static final String REFRESH_PATH = "/api/v1/auth";

  private final AuthProperties props;

  AuthCookies(AuthProperties props) {
    this.props = props;
  }

  ResponseCookie access(String token) {
    return build(ACCESS, token, "/", props.accessTokenTtl());
  }

  ResponseCookie refresh(String token) {
    return build(REFRESH, token, REFRESH_PATH, props.refreshTokenTtl());
  }

  ResponseCookie clearAccess() {
    return build(ACCESS, "", "/", Duration.ZERO);
  }

  ResponseCookie clearRefresh() {
    return build(REFRESH, "", REFRESH_PATH, Duration.ZERO);
  }

  private ResponseCookie build(String name, String value, String path, Duration maxAge) {
    return ResponseCookie.from(name, value)
        .httpOnly(true)
        .secure(props.cookieSecure())
        .sameSite("Strict")
        .path(path)
        .maxAge(maxAge)
        .build();
  }
}

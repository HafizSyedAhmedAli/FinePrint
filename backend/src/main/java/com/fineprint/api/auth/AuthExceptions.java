package com.fineprint.api.auth;

import com.fineprint.api.common.ApiException;
import java.util.Map;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;

public final class AuthExceptions {

  private AuthExceptions() {}

  public static final class EmailAlreadyUsed extends ApiException {
    public EmailAlreadyUsed() {
      super(HttpStatus.CONFLICT, "Email already registered");
    }
  }

  public static final class InvalidCredentials extends ApiException {
    public InvalidCredentials() {
      super(HttpStatus.UNAUTHORIZED, "Invalid email or password");
    }
  }

  public static final class InvalidRefreshToken extends ApiException {
    public InvalidRefreshToken() {
      super(HttpStatus.UNAUTHORIZED, "Invalid refresh token");
    }
  }

  public static final class InvalidPassword extends ApiException {
    public InvalidPassword(String message) {
      super(HttpStatus.BAD_REQUEST, message);
    }
  }

  public static final class AccountLocked extends ApiException {

    private final long retryAfterSeconds;

    public AccountLocked(long retryAfterSeconds) {
      super(HttpStatus.TOO_MANY_REQUESTS, "Too many failed logins. Try again later.");
      this.retryAfterSeconds = retryAfterSeconds;
    }

    @Override
    public Map<String, String> headers() {
      return Map.of(HttpHeaders.RETRY_AFTER, String.valueOf(retryAfterSeconds));
    }
  }
}

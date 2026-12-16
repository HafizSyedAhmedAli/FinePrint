package com.fineprint.api.common;

import java.util.Map;
import org.springframework.http.HttpStatus;

/** Base class for errors that become a Problem Details response. */
public abstract class ApiException extends RuntimeException {

  private final HttpStatus status;

  protected ApiException(HttpStatus status, String message) {
    super(message);
    this.status = status;
  }

  public HttpStatus status() {
    return status;
  }

  /** Extra response headers, for example Retry-After. */
  public Map<String, String> headers() {
    return Map.of();
  }
}

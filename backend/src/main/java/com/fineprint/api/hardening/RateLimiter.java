package com.fineprint.api.hardening;

import java.time.Instant;

/**
 * Decides whether one more request from a client may go ahead. One implementation counts in the
 * memory of this instance, the other counts in Redis so that every instance shares the count.
 */
public interface RateLimiter {

  /** {@code retryAfterSeconds} is 0 when the request is allowed. */
  record Decision(boolean allowed, long retryAfterSeconds) {}

  Decision tryAcquire(String key, int limit, Instant now);
}

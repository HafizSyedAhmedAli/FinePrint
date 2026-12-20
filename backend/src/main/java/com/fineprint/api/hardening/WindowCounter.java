package com.fineprint.api.hardening;

import java.time.Duration;

/** Counts hits per key inside a time window that starts with the first hit. */
public interface WindowCounter {

  /** {@code count} includes this hit; {@code ttlMillis} is how long the window has left. */
  record Count(long count, long ttlMillis) {}

  Count increment(String key, Duration window);
}

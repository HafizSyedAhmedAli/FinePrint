package com.fineprint.api.hardening;

import java.time.Duration;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;

/**
 * Counts requests per key in fixed time windows. It lives in memory, so every API instance counts
 * on its own; running several instances needs a shared store such as Redis behind the same
 * methods. Expired windows are removed on the way, so the map cannot grow without limit.
 */
public final class FixedWindowRateLimiter {

  /** {@code retryAfterSeconds} is 0 when the request is allowed. */
  public record Decision(boolean allowed, long retryAfterSeconds) {}

  private record Window(Instant start, int count) {}

  private static final int CLEANUP_EVERY = 256;

  private final Duration window;
  private final Map<String, Window> windows = new HashMap<>();
  private int calls;

  public FixedWindowRateLimiter(Duration window) {
    if (window.isNegative() || window.isZero()) {
      throw new IllegalArgumentException("window must be positive");
    }
    this.window = window;
  }

  public synchronized Decision tryAcquire(String key, int limit, Instant now) {
    if (++calls % CLEANUP_EVERY == 0) {
      windows.values().removeIf(w -> !now.isBefore(w.start().plus(window)));
    }
    Window current = windows.get(key);
    if (current == null || !now.isBefore(current.start().plus(window))) {
      windows.put(key, new Window(now, 1));
      return new Decision(true, 0);
    }
    if (current.count() >= limit) {
      long seconds = Duration.between(now, current.start().plus(window)).toSeconds() + 1;
      return new Decision(false, seconds);
    }
    windows.put(key, new Window(current.start(), current.count() + 1));
    return new Decision(true, 0);
  }

  /** Number of keys currently tracked. Used by tests. */
  synchronized int trackedKeys() {
    return windows.size();
  }
}

package com.fineprint.api.hardening;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Duration;
import java.time.Instant;
import java.util.HexFormat;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/**
 * A rate limiter whose counts live in Redis, so several API instances share one limit. Client
 * addresses are hashed before they are used as keys. If Redis cannot be reached the request is
 * counted by the in-memory limiter instead, so a Redis outage never takes the API down.
 */
public class RedisRateLimiter implements RateLimiter {

  private static final Logger log = LoggerFactory.getLogger(RedisRateLimiter.class);
  private static final String PREFIX = "rl:";

  private final WindowCounter counter;
  private final Duration window;
  private final RateLimiter fallback;

  public RedisRateLimiter(WindowCounter counter, Duration window, RateLimiter fallback) {
    this.counter = counter;
    this.window = window;
    this.fallback = fallback;
  }

  @Override
  public Decision tryAcquire(String key, int limit, Instant now) {
    try {
      WindowCounter.Count count = counter.increment(PREFIX + digest(key), window);
      if (count.count() <= limit) {
        return new Decision(true, 0);
      }
      return new Decision(false, Math.max(1, (count.ttlMillis() + 999) / 1000));
    } catch (RuntimeException e) {
      log.warn(
          "Redis rate limiter unavailable ({}), using the in-memory limiter",
          e.getClass().getSimpleName());
      return fallback.tryAcquire(key, limit, now);
    }
  }

  private static String digest(String key) {
    try {
      byte[] hash =
          MessageDigest.getInstance("SHA-256").digest(key.getBytes(StandardCharsets.UTF_8));
      return HexFormat.of().formatHex(hash, 0, 16);
    } catch (NoSuchAlgorithmException e) {
      throw new IllegalStateException(e);
    }
  }
}

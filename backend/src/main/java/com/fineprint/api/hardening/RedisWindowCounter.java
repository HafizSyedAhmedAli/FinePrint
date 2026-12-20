package com.fineprint.api.hardening;

import java.time.Duration;
import java.util.concurrent.TimeUnit;
import org.springframework.data.redis.core.StringRedisTemplate;

/**
 * The Redis side of the rate limiter. The window starts at the first hit (a key that expires), so
 * every API instance sees the same count. If a key ever has no expiry (for example the app stopped
 * between the two commands), the expiry is set on the next hit, so a client is never blocked
 * forever.
 */
public class RedisWindowCounter implements WindowCounter {

  private final StringRedisTemplate template;

  public RedisWindowCounter(StringRedisTemplate template) {
    this.template = template;
  }

  @Override
  public Count increment(String key, Duration window) {
    Long count = template.opsForValue().increment(key);
    if (count == null) {
      throw new IllegalStateException("Redis returned no count");
    }
    Long ttl = template.getExpire(key, TimeUnit.MILLISECONDS);
    if (ttl == null || ttl < 0) {
      template.expire(key, window);
      ttl = window.toMillis();
    }
    return new Count(count, ttl);
  }
}

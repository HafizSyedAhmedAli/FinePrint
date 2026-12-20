package com.fineprint.api.hardening;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class RedisRateLimiterTest {

  private static final Instant NOW = Instant.parse("2026-12-20T10:00:00Z");
  private static final Duration WINDOW = Duration.ofMinutes(1);

  /** Counts like Redis would, and remembers which keys it was asked about. */
  private static final class FakeCounter implements WindowCounter {
    final Map<String, Long> counts = new HashMap<>();
    final List<String> keys = new ArrayList<>();
    long ttlMillis = 42_100;
    boolean down;

    @Override
    public Count increment(String key, Duration window) {
      if (down) {
        throw new IllegalStateException("connection refused");
      }
      keys.add(key);
      return new Count(counts.merge(key, 1L, Long::sum), ttlMillis);
    }
  }

  private final FakeCounter counter = new FakeCounter();
  private final FixedWindowRateLimiter fallback = new FixedWindowRateLimiter(WINDOW);
  private final RedisRateLimiter limiter = new RedisRateLimiter(counter, WINDOW, fallback);

  @Test
  void allowsRequestsUpToTheLimit() {
    assertThat(limiter.tryAcquire("auth|1.2.3.4", 2, NOW).allowed()).isTrue();
    assertThat(limiter.tryAcquire("auth|1.2.3.4", 2, NOW).allowed()).isTrue();
  }

  @Test
  void refusesAfterTheLimitAndRoundsRetryAfterUp() {
    limiter.tryAcquire("a", 1, NOW);

    RateLimiter.Decision decision = limiter.tryAcquire("a", 1, NOW);

    assertThat(decision.allowed()).isFalse();
    assertThat(decision.retryAfterSeconds()).isEqualTo(43); // 42.1 seconds left
  }

  @Test
  void retryAfterIsNeverZero() {
    limiter.tryAcquire("a", 1, NOW);
    counter.ttlMillis = 0;

    assertThat(limiter.tryAcquire("a", 1, NOW).retryAfterSeconds()).isEqualTo(1);
  }

  @Test
  void clientAddressesAreHashedBeforeTheyReachRedis() {
    limiter.tryAcquire("auth|203.0.113.7", 5, NOW);

    assertThat(counter.keys).hasSize(1);
    assertThat(counter.keys.get(0)).startsWith("rl:").doesNotContain("203.0.113.7");
  }

  @Test
  void theSameClientAlwaysGetsTheSameKey() {
    limiter.tryAcquire("auth|203.0.113.7", 5, NOW);
    limiter.tryAcquire("auth|203.0.113.7", 5, NOW);
    limiter.tryAcquire("analysis|203.0.113.7", 5, NOW);

    assertThat(counter.keys.get(0)).isEqualTo(counter.keys.get(1));
    assertThat(counter.keys.get(0)).isNotEqualTo(counter.keys.get(2));
  }

  @Test
  void usesTheInMemoryLimiterWhenRedisIsDown() {
    counter.down = true;

    assertThat(limiter.tryAcquire("a", 1, NOW).allowed()).isTrue();
    assertThat(limiter.tryAcquire("a", 1, NOW).allowed()).isFalse();
  }
}

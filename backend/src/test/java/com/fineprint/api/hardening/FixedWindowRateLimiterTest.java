package com.fineprint.api.hardening;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.Duration;
import java.time.Instant;
import org.junit.jupiter.api.Test;

class FixedWindowRateLimiterTest {

  private static final Instant START = Instant.parse("2026-12-18T10:00:00Z");

  private final FixedWindowRateLimiter limiter = new FixedWindowRateLimiter(Duration.ofMinutes(1));

  @Test
  void allowsRequestsUpToTheLimit() {
    assertThat(limiter.tryAcquire("a", 2, START).allowed()).isTrue();
    assertThat(limiter.tryAcquire("a", 2, START.plusSeconds(1)).allowed()).isTrue();
  }

  @Test
  void refusesTheNextRequestAndSaysHowLongToWait() {
    limiter.tryAcquire("a", 2, START);
    limiter.tryAcquire("a", 2, START);

    FixedWindowRateLimiter.Decision decision = limiter.tryAcquire("a", 2, START.plusSeconds(10));

    assertThat(decision.allowed()).isFalse();
    assertThat(decision.retryAfterSeconds()).isEqualTo(51);
  }

  @Test
  void clientsDoNotShareACounter() {
    limiter.tryAcquire("a", 1, START);

    assertThat(limiter.tryAcquire("a", 1, START).allowed()).isFalse();
    assertThat(limiter.tryAcquire("b", 1, START).allowed()).isTrue();
  }

  @Test
  void aNewWindowStartsFresh() {
    limiter.tryAcquire("a", 1, START);
    limiter.tryAcquire("a", 1, START);

    assertThat(limiter.tryAcquire("a", 1, START.plusSeconds(60)).allowed()).isTrue();
  }

  @Test
  void expiredWindowsAreRemovedSoTheMapStaysSmall() {
    Instant later = START.plusSeconds(120);
    for (int i = 0; i < 1000; i++) {
      limiter.tryAcquire("old-" + i, 5, START);
    }
    for (int i = 0; i < 300; i++) {
      limiter.tryAcquire("fresh", 5, later);
    }

    assertThat(limiter.trackedKeys()).isLessThan(50);
  }

  @Test
  void rejectsAWindowThatIsNotPositive() {
    assertThatThrownBy(() -> new FixedWindowRateLimiter(Duration.ZERO))
        .isInstanceOf(IllegalArgumentException.class);
  }
}

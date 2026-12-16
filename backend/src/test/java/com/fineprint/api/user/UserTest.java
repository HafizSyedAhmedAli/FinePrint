package com.fineprint.api.user;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.time.Instant;
import org.junit.jupiter.api.Test;

class UserTest {

  private static final Instant NOW = Instant.parse("2026-11-15T10:00:00Z");
  private static final Duration LOCK = Duration.ofMinutes(15);

  private final User user = User.create("a@example.com", "hash", Role.USER, NOW);

  @Test
  void newUserIsNotLocked() {
    assertThat(user.isLockedAt(NOW)).isFalse();
    assertThat(user.getFailedLoginAttempts()).isZero();
  }

  @Test
  void failuresBelowTheLimitDoNotLock() {
    for (int i = 0; i < 4; i++) {
      user.recordFailedLogin(NOW, 5, LOCK);
    }

    assertThat(user.isLockedAt(NOW)).isFalse();
    assertThat(user.getFailedLoginAttempts()).isEqualTo(4);
  }

  @Test
  void reachingTheLimitLocksForTheConfiguredTime() {
    for (int i = 0; i < 5; i++) {
      user.recordFailedLogin(NOW, 5, LOCK);
    }

    assertThat(user.isLockedAt(NOW.plus(Duration.ofMinutes(14)))).isTrue();
    assertThat(user.isLockedAt(NOW.plus(LOCK))).isFalse();
    assertThat(user.getFailedLoginAttempts()).isZero();
  }

  @Test
  void successfulLoginClearsFailuresAndLock() {
    for (int i = 0; i < 5; i++) {
      user.recordFailedLogin(NOW, 5, LOCK);
    }

    user.recordSuccessfulLogin();

    assertThat(user.isLockedAt(NOW)).isFalse();
    assertThat(user.getFailedLoginAttempts()).isZero();
    assertThat(user.getLockedUntil()).isNull();
  }
}

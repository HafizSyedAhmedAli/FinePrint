package com.fineprint.api.auth;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.time.Instant;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class RefreshTokenTest {

  private static final Instant NOW = Instant.parse("2026-11-15T10:00:00Z");
  private static final Duration TTL = Duration.ofDays(14);

  @Test
  void generatedTokensAreLongUrlSafeAndUnique() {
    String first = RefreshToken.generateRawToken();
    String second = RefreshToken.generateRawToken();

    assertThat(first).hasSize(43).matches("[A-Za-z0-9_-]+");
    assertThat(first).isNotEqualTo(second);
  }

  @Test
  void hashIsStableHexAndNeverTheToken() {
    String raw = RefreshToken.generateRawToken();

    assertThat(RefreshToken.hash(raw)).isEqualTo(RefreshToken.hash(raw));
    assertThat(RefreshToken.hash(raw)).hasSize(64).matches("[0-9a-f]+").isNotEqualTo(raw);
  }

  @Test
  void tokenExpiresExactlyAtTheEndOfItsLifetime() {
    RefreshToken token = RefreshToken.issue(UUID.randomUUID(), "hash", NOW, TTL);

    assertThat(token.isExpiredAt(NOW.plus(TTL).minusSeconds(1))).isFalse();
    assertThat(token.isExpiredAt(NOW.plus(TTL))).isTrue();
  }

  @Test
  void revokeMarksTheTokenAsRevoked() {
    RefreshToken token = RefreshToken.issue(UUID.randomUUID(), "hash", NOW, TTL);

    token.revoke();

    assertThat(token.isRevoked()).isTrue();
  }
}

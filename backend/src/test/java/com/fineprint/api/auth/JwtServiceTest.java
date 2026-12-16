package com.fineprint.api.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.fineprint.api.user.Role;
import com.fineprint.api.user.User;
import com.nimbusds.jose.jwk.source.ImmutableSecret;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import org.junit.jupiter.api.Test;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;

class JwtServiceTest {

  private static final String SECRET = "unit-test-secret-0123456789-abcdefghij";
  private static final Instant NOW = Instant.parse("2026-11-15T10:00:00Z");

  private final SecretKey key = keyOf(SECRET);

  private final AuthProperties props =
      new AuthProperties(
          SECRET, Duration.ofMinutes(15), Duration.ofDays(14), false, 5, Duration.ofMinutes(15));

  private final JwtService service =
      new JwtService(new NimbusJwtEncoder(new ImmutableSecret<>(key)), props);

  private final JwtDecoder decoder =
      NimbusJwtDecoder.withSecretKey(key).macAlgorithm(MacAlgorithm.HS256).build();

  private final User user = User.create("admin@example.com", "hash", Role.ADMIN, NOW);

  @Test
  void tokenCarriesIdentityRoleAndAShortLifetime() {
    String token = service.issueAccessToken(user, Instant.now());

    Jwt jwt = decoder.decode(token);

    assertThat(jwt.getSubject()).isEqualTo(user.getId().toString());

    assertThat(jwt.getClaimAsString("email")).isEqualTo("admin@example.com");

    assertThat(jwt.getClaimAsStringList("roles")).containsExactly("ADMIN");

    assertThat(Duration.between(jwt.getIssuedAt(), jwt.getExpiresAt()))
        .isEqualTo(Duration.ofMinutes(15));
  }

  @Test
  void expiredTokenIsRejected() {
    String token = service.issueAccessToken(user, Instant.now().minus(Duration.ofHours(2)));

    assertThatThrownBy(() -> decoder.decode(token)).isInstanceOf(JwtException.class);
  }

  @Test
  void tokenSignedWithAnotherKeyIsRejected() {
    JwtService otherService =
        new JwtService(
            new NimbusJwtEncoder(
                new ImmutableSecret<>(keyOf("another-secret-0123456789-abcdefghij"))),
            props);

    String token = otherService.issueAccessToken(user, Instant.now());

    assertThatThrownBy(() -> decoder.decode(token)).isInstanceOf(JwtException.class);
  }

  private static SecretKey keyOf(String secret) {
    return new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
  }
}

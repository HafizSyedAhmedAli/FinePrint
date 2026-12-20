package com.fineprint.api.hardening;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fineprint.api.IntegrationTest;
import com.fineprint.api.analysis.AnalysisCache;
import com.fineprint.api.analysis.ClassifierInfo;
import com.fineprint.api.analysis.Finding;
import com.fineprint.api.analysis.RedisAnalysisCache;
import com.fineprint.api.crypto.FieldCipher;
import com.fineprint.api.scoring.Category;
import com.fineprint.api.scoring.ScoreBreakdown;
import com.fineprint.api.scoring.Severity;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.http.MediaType;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.testcontainers.containers.GenericContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

/** Runs the whole application against a real Redis. */
@IntegrationTest
@Testcontainers
class RedisIT {

  @Container
  static final GenericContainer<?> REDIS =
      new GenericContainer<>("redis:7-alpine").withExposedPorts(6379);

  @DynamicPropertySource
  static void redis(DynamicPropertyRegistry registry) {
    registry.add("app.redis.enabled", () -> "true");
    registry.add("spring.data.redis.host", REDIS::getHost);
    registry.add("spring.data.redis.port", () -> REDIS.getMappedPort(6379));
    registry.add("app.rate-limit.enabled", () -> "true");
    registry.add("app.rate-limit.analysis-limit", () -> "2");
  }

  private static final String TEXT =
      "{\"text\":\"Any dispute will be resolved only by binding arbitration. "
          + "We sell your personal information to advertisers.\"}";

  @Autowired MockMvc mvc;
  @Autowired StringRedisTemplate template;
  @Autowired RateLimiter limiter;
  @Autowired AnalysisCache cache;
  @Autowired FieldCipher cipher;

  @Test
  void theRedisVersionsAreUsedWhenRedisIsOn() {
    assertThat(limiter).isInstanceOf(RedisRateLimiter.class);
    assertThat(cache).isInstanceOf(RedisAnalysisCache.class);
  }

  @Test
  void twoInstancesShareOneRateLimit() {
    String client = "test|" + UUID.randomUUID();
    RateLimiter instanceA = redisLimiter();
    RateLimiter instanceB = redisLimiter();
    Instant now = Instant.now();

    assertThat(instanceA.tryAcquire(client, 2, now).allowed()).isTrue();
    assertThat(instanceB.tryAcquire(client, 2, now).allowed()).isTrue();

    RateLimiter.Decision third = instanceA.tryAcquire(client, 2, now);
    assertThat(third.allowed()).isFalse();
    assertThat(third.retryAfterSeconds()).isBetween(1L, 60L);
  }

  @Test
  void twoInstancesShareOneCache() {
    String key =
        AnalysisCache.key(
            "hash-" + UUID.randomUUID(), new ClassifierInfo("x", "1", false), "rules-1");
    AnalysisCache.Cached value =
        new AnalysisCache.Cached(
            new ScoreBreakdown(Severity.HIGH, 7, 0, 7),
            List.of(
                new Finding(
                    Category.ARBITRATION,
                    Severity.HIGH,
                    0.9,
                    0,
                    0,
                    10,
                    "binding arbitration",
                    List.of("BINDING_ARBITRATION"),
                    List.of(),
                    true)));

    new RedisAnalysisCache(template, cipher).put(key, value);

    assertThat(new RedisAnalysisCache(template, cipher).get(key)).contains(value);
    assertThat(new RedisAnalysisCache(template, cipher).get(key + "-other")).isEmpty();
  }

  @Test
  void analysesAreCachedEncryptedAndTheLimitIsEnforcedEndToEnd() throws Exception {
    for (int i = 0; i < 2; i++) {
      mvc.perform(post("/api/v1/analyses").contentType(MediaType.APPLICATION_JSON).content(TEXT))
          .andExpect(status().isOk());
    }

    Set<String> keys = template.keys("ac:*");
    assertThat(keys).isNotEmpty();
    for (String key : keys) {
      String stored = template.opsForValue().get(key);
      assertThat(stored).startsWith("enc:v1:").doesNotContain("advertisers");
    }
    assertThat(template.getExpire(keys.iterator().next())).isBetween(1L, 3600L);

    mvc.perform(post("/api/v1/analyses").contentType(MediaType.APPLICATION_JSON).content(TEXT))
        .andExpect(status().is(429))
        .andExpect(header().exists("Retry-After"));
    assertThat(template.keys("rl:*")).isNotEmpty();
    for (String key : template.keys("rl:*")) {
      assertThat(key).doesNotContain("127.0.0.1");
    }
  }

  private RateLimiter redisLimiter() {
    return new RedisRateLimiter(
        new RedisWindowCounter(template),
        Duration.ofMinutes(1),
        new FixedWindowRateLimiter(Duration.ofMinutes(1)));
  }
}

package com.fineprint.api.hardening;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.core.StringRedisTemplate;

/** Picks where the rate-limit counts live: in this instance's memory or in Redis. */
@Configuration
@EnableConfigurationProperties(RateLimitProperties.class)
class HardeningConfig {

  @Bean
  @ConditionalOnProperty(name = "app.redis.enabled", havingValue = "false", matchIfMissing = true)
  RateLimiter inMemoryRateLimiter(RateLimitProperties properties) {
    return new FixedWindowRateLimiter(properties.window());
  }

  @Bean
  @ConditionalOnProperty(name = "app.redis.enabled", havingValue = "true")
  RateLimiter redisRateLimiter(StringRedisTemplate template, RateLimitProperties properties) {
    return new RedisRateLimiter(
        new RedisWindowCounter(template),
        properties.window(),
        new FixedWindowRateLimiter(properties.window()));
  }
}

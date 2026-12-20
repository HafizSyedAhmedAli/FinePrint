package com.fineprint.api.analysis;

import com.fineprint.api.crypto.FieldCipher;
import java.time.Duration;
import java.util.Optional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;

/**
 * The cache used when Redis is on, shared by every API instance. Entries are encrypted with the
 * same data key as the saved results, because they contain quotes from the user's document, and
 * they expire after an hour. Redis is only a cache: if it cannot be reached or an entry cannot be
 * read, the document is simply analysed again.
 */
@Component
@ConditionalOnProperty(name = "app.redis.enabled", havingValue = "true")
public class RedisAnalysisCache implements AnalysisCache {

  private static final Logger log = LoggerFactory.getLogger(RedisAnalysisCache.class);
  static final String PREFIX = "ac:";
  static final Duration TTL = Duration.ofHours(1);

  private final StringRedisTemplate template;
  private final FieldCipher cipher;

  public RedisAnalysisCache(StringRedisTemplate template, FieldCipher cipher) {
    this.template = template;
    this.cipher = cipher;
  }

  @Override
  public Optional<Cached> get(String key) {
    try {
      String stored = template.opsForValue().get(PREFIX + key);
      if (stored == null) {
        return Optional.empty();
      }
      return Optional.of(AnalysisCacheCodec.decode(cipher.decrypt(stored, key)));
    } catch (RuntimeException e) {
      log.warn("Analysis cache read failed ({}), analysing again", e.getClass().getSimpleName());
      return Optional.empty();
    }
  }

  @Override
  public void put(String key, Cached value) {
    try {
      template
          .opsForValue()
          .set(PREFIX + key, cipher.encrypt(AnalysisCacheCodec.encode(value), key), TTL);
    } catch (RuntimeException e) {
      log.warn("Analysis cache write failed ({})", e.getClass().getSimpleName());
    }
  }
}

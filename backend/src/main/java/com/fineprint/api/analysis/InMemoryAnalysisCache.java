package com.fineprint.api.analysis;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

/**
 * The cache used when Redis is off: it lives in the memory of this instance and is limited in size
 * (least recently used goes first) and in age.
 */
@Component
@ConditionalOnProperty(name = "app.redis.enabled", havingValue = "false", matchIfMissing = true)
public class InMemoryAnalysisCache implements AnalysisCache {

  private record Entry(Cached value, Instant storedAt) {}

  static final int MAX_ENTRIES = 500;
  static final Duration TTL = Duration.ofHours(1);

  private final Clock clock;
  private final int maxEntries;
  private final Duration ttl;
  private final Map<String, Entry> entries;

  @Autowired
  public InMemoryAnalysisCache(Clock clock) {
    this(clock, MAX_ENTRIES, TTL);
  }

  InMemoryAnalysisCache(Clock clock, int maxEntries, Duration ttl) {
    this.clock = clock;
    this.maxEntries = maxEntries;
    this.ttl = ttl;
    // Access order: the entry used least recently is dropped first.
    this.entries =
        new LinkedHashMap<>(16, 0.75f, true) {
          @Override
          protected boolean removeEldestEntry(Map.Entry<String, Entry> eldest) {
            return size() > InMemoryAnalysisCache.this.maxEntries;
          }
        };
  }

  @Override
  public synchronized Optional<Cached> get(String key) {
    Entry entry = entries.get(key);
    if (entry == null) {
      return Optional.empty();
    }
    if (!clock.instant().isBefore(entry.storedAt().plus(ttl))) {
      entries.remove(key);
      return Optional.empty();
    }
    return Optional.of(entry.value());
  }

  @Override
  public synchronized void put(String key, Cached value) {
    entries.put(key, new Entry(value, clock.instant()));
  }

  synchronized int size() {
    return entries.size();
  }
}

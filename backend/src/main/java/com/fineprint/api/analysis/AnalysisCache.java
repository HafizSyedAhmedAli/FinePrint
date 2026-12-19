package com.fineprint.api.analysis;

import com.fineprint.api.scoring.ScoreBreakdown;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

/**
 * Remembers the findings and score for a document that was analysed recently, so the same text is
 * not analysed twice. The key is the text hash plus the classifier and ruleset versions, so a new
 * classifier or rule change never serves old answers. The document text itself is not kept here
 * (only the short evidence quotes), the cache is limited in size and age, and it lives in memory
 * only. It is per instance; a shared Redis cache would sit behind the same two methods.
 */
@Component
public class AnalysisCache {

  /** What is kept for one analysed document. */
  public record Cached(ScoreBreakdown breakdown, List<Finding> findings) {}

  private record Entry(Cached value, Instant storedAt) {}

  static final int MAX_ENTRIES = 500;
  static final Duration TTL = Duration.ofHours(1);

  private final Clock clock;
  private final int maxEntries;
  private final Duration ttl;
  private final Map<String, Entry> entries;

  @Autowired
  public AnalysisCache(Clock clock) {
    this(clock, MAX_ENTRIES, TTL);
  }

  AnalysisCache(Clock clock, int maxEntries, Duration ttl) {
    this.clock = clock;
    this.maxEntries = maxEntries;
    this.ttl = ttl;
    // Access order: the entry used least recently is dropped first.
    this.entries =
        new LinkedHashMap<>(16, 0.75f, true) {
          @Override
          protected boolean removeEldestEntry(Map.Entry<String, Entry> eldest) {
            return size() > AnalysisCache.this.maxEntries;
          }
        };
  }

  public static String key(String textHash, ClassifierInfo classifier, String rulesetVersion) {
    return textHash + "|" + classifier.name() + ":" + classifier.version() + "|" + rulesetVersion;
  }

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

  public synchronized void put(String key, Cached value) {
    entries.put(key, new Entry(value, clock.instant()));
  }

  synchronized int size() {
    return entries.size();
  }
}

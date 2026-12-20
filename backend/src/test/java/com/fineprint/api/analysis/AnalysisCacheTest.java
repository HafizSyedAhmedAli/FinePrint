package com.fineprint.api.analysis;

import static org.assertj.core.api.Assertions.assertThat;

import com.fineprint.api.ingestion.Clause;
import com.fineprint.api.ingestion.IngestedDocument;
import com.fineprint.api.ingestion.SourceType;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.Test;

class AnalysisCacheTest {

  /** A clock the test can move forward. */
  private static final class MutableClock extends Clock {
    Instant now = Instant.parse("2026-12-18T10:00:00Z");

    @Override
    public ZoneId getZone() {
      return ZoneOffset.UTC;
    }

    @Override
    public Clock withZone(ZoneId zone) {
      return this;
    }

    @Override
    public Instant instant() {
      return now;
    }
  }

  private static final String TEXT =
      "Any dispute will be resolved only by binding arbitration. You waive your right to a jury trial.";

  private final MutableClock clock = new MutableClock();

  private static IngestedDocument document(SourceType type, Integer pages) {
    return new IngestedDocument(
        type, TEXT, "hash-1", pages, List.of(new Clause(0, TEXT, 0, TEXT.length())));
  }

  /** The keyword classifier, counting how many clauses it was asked about. */
  private static ClauseClassifier counting(AtomicInteger calls, String version) {
    ClauseClassifier real = new KeywordClauseClassifier();
    return new ClauseClassifier() {
      @Override
      public ClassifierInfo info() {
        return new ClassifierInfo("keyword-standin", version, false);
      }

      @Override
      public List<Prediction> predict(Clause clause) {
        calls.incrementAndGet();
        return real.predict(clause);
      }
    };
  }

  @Test
  void theSameDocumentIsAnalysedOnlyOnce() {
    AtomicInteger calls = new AtomicInteger();
    AnalysisService service =
        new AnalysisService(counting(calls, "1"), new InMemoryAnalysisCache(clock));

    AnalysisResult first = service.analyze(document(SourceType.TEXT, null));
    int callsAfterFirst = calls.get();
    AnalysisResult second = service.analyze(document(SourceType.TEXT, null));

    assertThat(calls.get()).isEqualTo(callsAfterFirst);
    assertThat(second.score()).isEqualTo(first.score());
    assertThat(second.findings()).isEqualTo(first.findings());
  }

  @Test
  void aCachedAnswerStillCarriesTheCurrentDocumentDetails() {
    AnalysisService service =
        new AnalysisService(counting(new AtomicInteger(), "1"), new InMemoryAnalysisCache(clock));
    service.analyze(document(SourceType.TEXT, null));

    AnalysisResult again = service.analyze(document(SourceType.PDF, 3));

    assertThat(again.sourceType()).isEqualTo(SourceType.PDF);
    assertThat(again.pageCount()).isEqualTo(3);
    assertThat(again.text()).isEqualTo(TEXT);
  }

  @Test
  void aNewClassifierVersionNeverGetsAnOldAnswer() {
    AtomicInteger calls = new AtomicInteger();
    AnalysisCache cache = new InMemoryAnalysisCache(clock);
    new AnalysisService(counting(calls, "1"), cache).analyze(document(SourceType.TEXT, null));
    int callsAfterFirst = calls.get();

    new AnalysisService(counting(calls, "2"), cache).analyze(document(SourceType.TEXT, null));

    assertThat(calls.get()).isGreaterThan(callsAfterFirst);
  }

  @Test
  void entriesExpireAfterTheTimeToLive() {
    AtomicInteger calls = new AtomicInteger();
    AnalysisService service =
        new AnalysisService(counting(calls, "1"), new InMemoryAnalysisCache(clock));
    service.analyze(document(SourceType.TEXT, null));
    int callsAfterFirst = calls.get();

    clock.now = clock.now.plus(Duration.ofHours(2));
    service.analyze(document(SourceType.TEXT, null));

    assertThat(calls.get()).isGreaterThan(callsAfterFirst);
  }

  @Test
  void theLeastRecentlyUsedEntryIsDroppedWhenFull() {
    InMemoryAnalysisCache cache = new InMemoryAnalysisCache(clock, 2, Duration.ofHours(1));
    AnalysisCache.Cached value = new AnalysisCache.Cached(null, List.of());
    cache.put("a", value);
    cache.put("b", value);
    cache.get("a");
    cache.put("c", value);

    assertThat(cache.get("b")).isEmpty();
    assertThat(cache.get("a")).isPresent();
    assertThat(cache.size()).isEqualTo(2);
  }

  @Test
  void theOneArgumentConstructorNeverCaches() {
    AtomicInteger calls = new AtomicInteger();
    AnalysisService service = new AnalysisService(counting(calls, "1"));
    service.analyze(document(SourceType.TEXT, null));
    int perAnalysis = calls.get();

    service.analyze(document(SourceType.TEXT, null));

    assertThat(calls.get()).isEqualTo(perAnalysis * 2);
  }
}

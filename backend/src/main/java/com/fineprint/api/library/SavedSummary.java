package com.fineprint.api.library;

import com.fineprint.api.ingestion.SourceType;
import java.time.Instant;
import java.util.UUID;

/**
 * {@code readable} is false when the encrypted title cannot be decrypted, for example because the
 * row was saved with a different key. The title is then empty. The score, dates and versions are
 * not encrypted, so they are still shown, and the row can still be deleted.
 */
public record SavedSummary(
    UUID id,
    String title,
    SourceType sourceType,
    int score,
    String classifierVersion,
    String rulesetVersion,
    Instant createdAt,
    boolean readable) {

  /** The same row, marked as one whose text cannot be read. */
  SavedSummary unreadable() {
    return new SavedSummary(
        id, "", sourceType, score, classifierVersion, rulesetVersion, createdAt, false);
  }
}

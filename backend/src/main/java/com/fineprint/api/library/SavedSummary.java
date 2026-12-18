package com.fineprint.api.library;

import com.fineprint.api.ingestion.SourceType;
import java.time.Instant;
import java.util.UUID;

public record SavedSummary(
    UUID id,
    String title,
    SourceType sourceType,
    int score,
    String classifierVersion,
    String rulesetVersion,
    Instant createdAt) {}

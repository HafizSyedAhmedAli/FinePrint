package com.fineprint.api.ingestion;

import java.util.List;

/**
 * A document that has been read and split into clauses. It only lives in memory: nothing here is
 * stored or logged. {@code textHash} is the SHA-256 of the normalised text and later becomes part
 * of the cache key. {@code pageCount} is null for pasted text.
 */
public record IngestedDocument(
    SourceType sourceType, String text, String textHash, Integer pageCount, List<Clause> clauses) {}

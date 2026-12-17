package com.fineprint.api.ingestion;

/**
 * One clause of a document. The offsets point into the normalised text, so {@code
 * text.substring(startOffset, endOffset)} equals {@code text()}. The end offset is exclusive.
 */
public record Clause(int position, String text, int startOffset, int endOffset) {}

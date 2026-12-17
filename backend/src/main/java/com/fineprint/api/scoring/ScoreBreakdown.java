package com.fineprint.api.scoring;

/**
 * How a score was reached: {@code base} comes from the worst severity found, {@code extras} adds
 * for further serious findings, and {@code total} is the rounded sum, at most 10.
 */
public record ScoreBreakdown(Severity worstSeverity, int base, double extras, int total) {}

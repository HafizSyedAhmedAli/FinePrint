package com.fineprint.api.analysis;

import com.fineprint.api.scoring.Category;

/**
 * A classifier's opinion that a clause belongs to a category. {@code evidenceStart} and {@code
 * evidenceEnd} mark the supporting text as offsets into the whole document (end exclusive).
 */
public record Prediction(
    Category category, double confidence, int evidenceStart, int evidenceEnd) {}

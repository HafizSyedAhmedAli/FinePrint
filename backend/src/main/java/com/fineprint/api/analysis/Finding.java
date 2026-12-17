package com.fineprint.api.analysis;

import com.fineprint.api.scoring.Category;
import com.fineprint.api.scoring.Severity;
import java.util.List;

/**
 * One risky clause found in the document, with the evidence that supports it. {@code
 * countedInScore} is false for a finding that repeats a category already covered by a more serious
 * (or equally serious and more confident) finding: duplicates are counted once.
 */
public record Finding(
    Category category,
    Severity severity,
    double confidence,
    int clausePosition,
    int evidenceStart,
    int evidenceEnd,
    String evidenceText,
    List<String> reasons,
    List<String> safeguards,
    boolean countedInScore) {}

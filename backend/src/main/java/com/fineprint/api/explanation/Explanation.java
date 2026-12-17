package com.fineprint.api.explanation;

import com.fineprint.api.scoring.Category;
import com.fineprint.api.scoring.Severity;

/**
 * A plain-language explanation for one category at one severity. {@code reviewed} stays false until
 * a person has checked the wording, especially the Urdu.
 */
public record Explanation(
    Category category, Severity severity, String textEn, String textUr, boolean reviewed) {}

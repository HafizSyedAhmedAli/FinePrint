package com.fineprint.api.scoring;

import java.util.Collection;

/**
 * Turns the severities of the counted findings into a score from 1 to 10, where a higher score
 * means more risk for the consumer.
 *
 * <ul>
 *   <li>Base: no findings 1, worst is LOW 2, worst is MEDIUM 4, worst is HIGH 7.
 *   <li>Each further HIGH finding adds 1. Each further MEDIUM finding adds 0.5. LOW adds nothing.
 *   <li>The sum is rounded half up and capped at 10.
 * </ul>
 */
public final class ScoreCalculator {

  private ScoreCalculator() {}

  public static ScoreBreakdown calculate(Collection<Severity> counted) {
    long high = counted.stream().filter(s -> s == Severity.HIGH).count();
    long medium = counted.stream().filter(s -> s == Severity.MEDIUM).count();
    long low = counted.stream().filter(s -> s == Severity.LOW).count();

    Severity worst = null;
    int base = 1;
    double extras = 0;
    if (high > 0) {
      worst = Severity.HIGH;
      base = 7;
      extras = (high - 1) * 1.0 + medium * 0.5;
    } else if (medium > 0) {
      worst = Severity.MEDIUM;
      base = 4;
      extras = (medium - 1) * 0.5;
    } else if (low > 0) {
      worst = Severity.LOW;
      base = 2;
    }
    int total = (int) Math.min(10, Math.floor(base + extras + 0.5));
    return new ScoreBreakdown(worst, base, extras, total);
  }
}

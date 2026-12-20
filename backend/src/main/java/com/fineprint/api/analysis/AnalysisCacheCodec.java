package com.fineprint.api.analysis;

import com.fineprint.api.scoring.Category;
import com.fineprint.api.scoring.ScoreBreakdown;
import com.fineprint.api.scoring.Severity;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Base64;
import java.util.List;

/**
 * Turns a cached analysis into text and back, for storing in Redis. It is a plain line format (no
 * extra libraries): the evidence text is base64 so quotes may contain any character. The first line
 * is the format version, so a later change to the format makes old entries miss instead of being
 * misread.
 */
final class AnalysisCacheCodec {

  private static final String VERSION = "v1";
  private static final String NONE = "-";

  private AnalysisCacheCodec() {}

  static String encode(AnalysisCache.Cached cached) {
    ScoreBreakdown b = cached.breakdown();
    StringBuilder out = new StringBuilder(VERSION).append('\n');
    out.append(b.worstSeverity() == null ? NONE : b.worstSeverity().name())
        .append('|')
        .append(b.base())
        .append('|')
        .append(b.extras())
        .append('|')
        .append(b.total());
    for (Finding f : cached.findings()) {
      out.append('\n')
          .append(f.category().name())
          .append('|')
          .append(f.severity().name())
          .append('|')
          .append(f.confidence())
          .append('|')
          .append(f.clausePosition())
          .append('|')
          .append(f.evidenceStart())
          .append('|')
          .append(f.evidenceEnd())
          .append('|')
          .append(
              Base64.getEncoder().encodeToString(f.evidenceText().getBytes(StandardCharsets.UTF_8)))
          .append('|')
          .append(String.join(",", f.reasons()))
          .append('|')
          .append(String.join(",", f.safeguards()))
          .append('|')
          .append(f.countedInScore());
    }
    return out.toString();
  }

  /** Throws {@link IllegalArgumentException} for text that is not a valid cached analysis. */
  static AnalysisCache.Cached decode(String text) {
    String[] lines = text.split("\n", -1);
    if (lines.length < 2 || !VERSION.equals(lines[0])) {
      throw new IllegalArgumentException("Unknown cache format");
    }
    String[] b = lines[1].split("\\|", -1);
    ScoreBreakdown breakdown =
        new ScoreBreakdown(
            NONE.equals(b[0]) ? null : Severity.valueOf(b[0]),
            Integer.parseInt(b[1]),
            Double.parseDouble(b[2]),
            Integer.parseInt(b[3]));
    List<Finding> findings = new ArrayList<>();
    for (int i = 2; i < lines.length; i++) {
      String[] f = lines[i].split("\\|", -1);
      if (f.length != 10) {
        throw new IllegalArgumentException("Broken cache entry");
      }
      findings.add(
          new Finding(
              Category.valueOf(f[0]),
              Severity.valueOf(f[1]),
              Double.parseDouble(f[2]),
              Integer.parseInt(f[3]),
              Integer.parseInt(f[4]),
              Integer.parseInt(f[5]),
              new String(Base64.getDecoder().decode(f[6]), StandardCharsets.UTF_8),
              codes(f[7]),
              codes(f[8]),
              Boolean.parseBoolean(f[9])));
    }
    return new AnalysisCache.Cached(breakdown, List.copyOf(findings));
  }

  private static List<String> codes(String joined) {
    return joined.isEmpty() ? List.of() : List.copyOf(Arrays.asList(joined.split(",")));
  }
}

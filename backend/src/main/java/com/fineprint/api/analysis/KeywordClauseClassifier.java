package com.fineprint.api.analysis;

import com.fineprint.api.ingestion.Clause;
import com.fineprint.api.scoring.Category;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.springframework.stereotype.Component;

/**
 * A simple stand-in for the real classifier: a clause belongs to a category when it matches one of
 * that category's phrases. It exists so the rest of the system can be built and tested now. It is
 * NOT a trained model and its confidence is only a count of how many phrases matched.
 */
@Component
public class KeywordClauseClassifier implements ClauseClassifier {

  static final ClassifierInfo INFO = new ClassifierInfo("keyword-standin", "1", false);
  private static final int MAX_EVIDENCE_CHARS = 500;

  private static final Map<Category, List<Pattern>> PATTERNS = new EnumMap<>(Category.class);

  private static void add(Category category, String... regexes) {
    List<Pattern> list = new ArrayList<>();
    for (String regex : regexes) {
      list.add(Pattern.compile(regex));
    }
    PATTERNS.put(category, list);
  }

  static {
    add(
        Category.AUTO_RENEWAL,
        "auto(?:matic(?:ally)?)?[- ]?renew",
        "renews? automatically",
        "will (?:be )?(?:automatically )?renew",
        "automatically (?:be )?(?:extended|continues?)",
        "continues? (?:on a )?(?:month|year)[- ]to[- ](?:month|year)",
        "evergreen");
    add(
        Category.CANCELLATION,
        "\\bcancel",
        "\\bunsubscribe",
        "notice period",
        "terminate (?:this|your|the) (?:agreement|subscription|membership|account|contract)",
        "non-?refundable",
        "no refunds?");
    add(
        Category.PRICE_CHANGES,
        "(?:change|increase|adjust|modify|revise)[^.]{0,40}\\b(?:prices?|pricing|fees?|rates?|charges?)\\b",
        "\\b(?:prices?|pricing|fees?)\\b[^.]{0,40}(?:change|increase|adjust)",
        "then-current (?:price|rate|fee)");
    add(
        Category.DATA_SHARING,
        "\\b(?:share|sell|disclose|transfer|rent)\\b[^.]{0,60}(?:third[- ]part|partners|affiliates|advertis|data brokers|service providers|marketing)",
        "third[- ]part(?:y|ies)",
        "\\bsell(?:ing)? (?:your )?(?:personal )?(?:data|information)",
        "data brokers");
    add(
        Category.ARBITRATION,
        "arbitrat",
        "class[- ]action",
        "waive[^.]{0,40}(?:jury|trial)",
        "jury trial");
    add(
        Category.LIABILITY,
        "(?:not|never) be liable",
        "limitation of liability",
        "limit(?:s|ed)? [^.]{0,30}liability",
        "indemnif",
        "hold harmless",
        "\\bas[- ]is\\b",
        "without warrant",
        "disclaim",
        "(?:indirect|consequential) damages",
        "in no event");
  }

  @Override
  public ClassifierInfo info() {
    return INFO;
  }

  @Override
  public List<Prediction> predict(Clause clause) {
    String text = clause.text();
    String lower = text.toLowerCase(Locale.ROOT);
    List<Prediction> predictions = new ArrayList<>();
    for (Map.Entry<Category, List<Pattern>> entry : PATTERNS.entrySet()) {
      int hits = 0;
      int firstMatch = -1;
      int firstMatchEnd = -1;
      for (Pattern pattern : entry.getValue()) {
        Matcher m = pattern.matcher(lower);
        if (m.find()) {
          hits++;
          if (firstMatch < 0 || m.start() < firstMatch) {
            firstMatch = m.start();
            firstMatchEnd = m.end();
          }
        }
      }
      if (hits > 0) {
        int[] evidence = sentenceAround(text, firstMatch, firstMatchEnd);
        predictions.add(
            new Prediction(
                entry.getKey(),
                confidence(hits),
                clause.startOffset() + evidence[0],
                clause.startOffset() + evidence[1]));
      }
    }
    return predictions;
  }

  /** One phrase matched 0.60, two 0.75, three or more 0.90. Not a probability. */
  static double confidence(int hits) {
    return hits >= 3 ? 0.90 : hits == 2 ? 0.75 : 0.60;
  }

  /** The sentence containing the match, as [start, end) offsets inside the clause text. */
  static int[] sentenceAround(String text, int matchStart, int matchEnd) {
    int start = 0;
    for (int i = matchStart - 1; i > 0; i--) {
      char c = text.charAt(i - 1);
      if (isBoundary(text, i - 1) || c == '\n') {
        start = i;
        break;
      }
    }
    int end = text.length();
    for (int i = matchEnd; i < text.length(); i++) {
      if (isBoundary(text, i) || text.charAt(i) == '\n') {
        end = text.charAt(i) == '\n' ? i : i + 1;
        break;
      }
    }
    while (start < end && Character.isWhitespace(text.charAt(start))) {
      start++;
    }
    if (end - start > MAX_EVIDENCE_CHARS) {
      start = Math.max(start, matchStart - 100);
      end = Math.min(end, start + MAX_EVIDENCE_CHARS);
    }
    return new int[] {start, end};
  }

  /** A sentence mark followed by whitespace, so "3.5" does not end a sentence. */
  private static boolean isBoundary(String text, int index) {
    char c = text.charAt(index);
    return (c == '.' || c == '!' || c == '?')
        && index + 1 < text.length()
        && Character.isWhitespace(text.charAt(index + 1));
  }
}

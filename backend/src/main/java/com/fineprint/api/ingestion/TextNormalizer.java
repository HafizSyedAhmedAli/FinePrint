package com.fineprint.api.ingestion;

import java.text.Normalizer;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Pattern;

/**
 * Cleans text that came from a PDF or a paste so that clause splitting works on it: PDF text is
 * hard-wrapped, hyphenated at line ends and full of odd spaces. The result has one paragraph per
 * block, separated by a blank line. A heading stays attached to the text below it.
 */
public final class TextNormalizer {

  private static final Pattern INVISIBLE = Pattern.compile("[\\u00AD\\u200B\\u2060\\uFEFF]");
  private static final Pattern LINE_BREAKS =
      Pattern.compile("\\r\\n|[\\r\\u0085\\u2028\\u2029\\f]");
  private static final Pattern HYPHEN_AT_LINE_END = Pattern.compile("(?<=\\p{Ll})-\\n(?=\\p{Ll})");
  private static final Pattern SPACES = Pattern.compile("[\\p{Zs}\\t\\u000B]+");
  private static final Pattern PAGE_NUMBER =
      Pattern.compile("(?i)(?:page\\s+)?\\d{1,4}(?:\\s+(?:of|/)\\s+\\d{1,4})?");

  /** A line that starts a new list item or numbered clause: "1.", "2.3", "(a)", "-", "•". */
  private static final Pattern BLOCK_START =
      Pattern.compile(
          "(?:\\d+(?:\\.\\d+)*[.)]|\\d+(?:\\.\\d+)+|\\(?[A-Za-z0-9]{1,4}\\)|[•*–-])\\s.*");

  private static final int MAX_HEADING_CHARS = 60;

  private TextNormalizer() {}

  public static String normalize(String raw) {
    if (raw == null) {
      return "";
    }
    String text = Normalizer.normalize(raw, Normalizer.Form.NFKC);
    text = INVISIBLE.matcher(text).replaceAll("");
    text = LINE_BREAKS.matcher(text).replaceAll("\n");
    text = HYPHEN_AT_LINE_END.matcher(text).replaceAll("");
    text = SPACES.matcher(text).replaceAll(" ");

    List<String> paragraphs = new ArrayList<>();
    StringBuilder current = new StringBuilder();
    String previousLine = "";
    int linesInCurrent = 0;
    for (String rawLine : text.split("\n", -1)) {
      String line = rawLine.strip();
      if (line.isEmpty()) {
        flush(current, paragraphs);
        previousLine = "";
        linesInCurrent = 0;
        continue;
      }
      if (PAGE_NUMBER.matcher(line).matches()) {
        continue;
      }
      if (current.length() == 0) {
        linesInCurrent = 0;
      } else if (BLOCK_START.matcher(line).matches()) {
        flush(current, paragraphs);
        linesInCurrent = 0;
      } else if (linesInCurrent == 1 && isHeading(previousLine, line)) {
        current.append('\n'); // keep a heading together with the text under it
      } else if (endsSentence(previousLine) && Character.isUpperCase(line.codePointAt(0))) {
        flush(current, paragraphs);
        linesInCurrent = 0;
      } else {
        current.append(' ');
      }
      current.append(line);
      previousLine = line;
      linesInCurrent++;
    }
    flush(current, paragraphs);
    return String.join("\n\n", paragraphs);
  }

  /** A short line without closing punctuation, followed by a line that starts a sentence. */
  private static boolean isHeading(String previousLine, String line) {
    char last = previousLine.charAt(previousLine.length() - 1);
    return previousLine.length() <= MAX_HEADING_CHARS
        && !endsSentence(previousLine)
        && last != ','
        && last != ';'
        && last != '-' // an unfinished line is wrapped text, not a heading
        && Character.isUpperCase(line.codePointAt(0));
  }

  private static boolean endsSentence(String line) {
    char last = line.charAt(line.length() - 1);
    return last == '.' || last == '!' || last == '?' || last == ':';
  }

  private static void flush(StringBuilder current, List<String> paragraphs) {
    if (current.length() > 0) {
      paragraphs.add(current.toString());
      current.setLength(0);
    }
  }
}

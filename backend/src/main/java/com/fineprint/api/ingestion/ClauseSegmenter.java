package com.fineprint.api.ingestion;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;

/**
 * Splits normalised text into clauses. A paragraph (text between blank lines) is one clause; a
 * paragraph that is too long is split at sentence boundaries, and a single sentence that is still
 * too long is cut at a space. Every clause keeps its position in the text, so a result page can
 * highlight it later.
 */
public final class ClauseSegmenter {

  static final int MAX_CLAUSE_CHARS = 1_200;
  static final int MIN_CLAUSE_CHARS = 15;

  private static final Set<String> ABBREVIATIONS =
      Set.of(
          "e.g", "i.e", "inc", "ltd", "co", "corp", "no", "mr", "mrs", "ms", "dr", "vs", "approx");

  private ClauseSegmenter() {}

  public static List<Clause> segment(String text) {
    List<Clause> clauses = new ArrayList<>();
    int length = text.length();
    int start = 0;
    while (start <= length) {
      int end = text.indexOf("\n\n", start);
      if (end < 0) {
        end = length;
      }
      splitParagraph(text, start, end, clauses);
      start = end + 2;
    }
    return clauses;
  }

  private static void splitParagraph(String text, int start, int end, List<Clause> out) {
    int chunkStart = -1;
    int chunkEnd = -1;
    for (int[] sentence : sentences(text, start, end)) {
      if (sentence[1] - sentence[0] > MAX_CLAUSE_CHARS) {
        emit(text, chunkStart, chunkEnd, out);
        chunkStart = -1;
        hardSplit(text, sentence[0], sentence[1], out);
      } else if (chunkStart < 0) {
        chunkStart = sentence[0];
        chunkEnd = sentence[1];
      } else if (sentence[1] - chunkStart > MAX_CLAUSE_CHARS) {
        emit(text, chunkStart, chunkEnd, out);
        chunkStart = sentence[0];
        chunkEnd = sentence[1];
      } else {
        chunkEnd = sentence[1];
      }
    }
    emit(text, chunkStart, chunkEnd, out);
  }

  /** Sentence spans inside [from, to), each without leading or trailing whitespace. */
  private static List<int[]> sentences(String text, int from, int to) {
    List<int[]> spans = new ArrayList<>();
    int sentenceStart = skipSpaces(text, from, to);
    for (int i = sentenceStart; i < to; i++) {
      char c = text.charAt(i);
      if (c != '.' && c != '!' && c != '?') {
        continue;
      }
      int end = i + 1;
      while (end < to && isCloser(text.charAt(end))) {
        end++;
      }
      int next = skipSpaces(text, end, to);
      if (next >= to || next == end) {
        continue; // end of paragraph, or no whitespace after the mark (3.5, e.g.com)
      }
      char n = text.charAt(next);
      boolean startsSentence = Character.isUpperCase(n) || Character.isDigit(n) || isOpener(n);
      if (!startsSentence || (c == '.' && endsWithAbbreviation(text, sentenceStart, i))) {
        continue;
      }
      spans.add(new int[] {sentenceStart, end});
      sentenceStart = next;
      i = next - 1;
    }
    if (sentenceStart < to) {
      spans.add(new int[] {sentenceStart, trimEnd(text, sentenceStart, to)});
    }
    return spans;
  }

  private static boolean endsWithAbbreviation(String text, int sentenceStart, int dot) {
    int wordStart = dot;
    while (wordStart > sentenceStart && !Character.isWhitespace(text.charAt(wordStart - 1))) {
      wordStart--;
    }
    String word = text.substring(wordStart, dot).toLowerCase(java.util.Locale.ROOT);
    return word.length() == 1
        || ABBREVIATIONS.contains(word)
        || word.indexOf('.') >= 0
        || word.chars().allMatch(Character::isDigit);
  }

  private static void hardSplit(String text, int start, int end, List<Clause> out) {
    int s = start;
    while (end - s > MAX_CLAUSE_CHARS) {
      int cut = text.lastIndexOf(' ', s + MAX_CLAUSE_CHARS);
      if (cut <= s) {
        cut = s + MAX_CLAUSE_CHARS;
        if (Character.isLowSurrogate(text.charAt(cut))) {
          cut--;
        }
      }
      emit(text, s, cut, out);
      s = skipSpaces(text, cut, end);
    }
    emit(text, s, end, out);
  }

  /** Adds the clause unless it is too short to mean anything (a page number, a stray bullet). */
  private static void emit(String text, int start, int end, List<Clause> out) {
    if (start < 0) {
      return;
    }
    int s = skipSpaces(text, start, end);
    int e = trimEnd(text, s, end);
    if (e - s < MIN_CLAUSE_CHARS
        || text.substring(s, e).codePoints().noneMatch(Character::isLetter)) {
      return;
    }
    out.add(new Clause(out.size(), text.substring(s, e), s, e));
  }

  private static int skipSpaces(String text, int from, int to) {
    int i = from;
    while (i < to && Character.isWhitespace(text.charAt(i))) {
      i++;
    }
    return i;
  }

  private static int trimEnd(String text, int from, int to) {
    int i = to;
    while (i > from && Character.isWhitespace(text.charAt(i - 1))) {
      i--;
    }
    return i;
  }

  private static boolean isCloser(char c) {
    return c == ')' || c == '"' || c == '\'' || c == '”' || c == '’';
  }

  private static boolean isOpener(char c) {
    return c == '(' || c == '"' || c == '“' || c == '\'' || c == '‘';
  }
}

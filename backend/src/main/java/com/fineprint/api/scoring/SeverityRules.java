package com.fineprint.api.scoring;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * The documented rules that turn a clause of a known category into a severity.
 *
 * <p>The classifier only decides WHICH category a clause belongs to. How serious it is comes from
 * these rules, which read the clause text for risk factors (for example "binding arbitration") and
 * for safeguards (for example "you may opt out"). Every safeguard found lowers the severity by one
 * step, never below LOW. The same input always gives the same result, so each rule can be tested
 * and explained.
 */
public final class SeverityRules {

  private SeverityRules() {}

  // ---- the original rule, kept as it was ----

  public static Severity autoRenewal(boolean autoRenews, boolean hasCancellationClause) {
    if (!autoRenews) {
      return Severity.LOW;
    }
    return hasCancellationClause ? Severity.MEDIUM : Severity.HIGH;
  }

  // ---- shared helpers ----

  private static final Pattern CANCELLATION_WORDS =
      Pattern.compile(
          "\\bcancel|\\bunsubscribe|\\bterminate (?:this|your|the) "
              + "(?:agreement|subscription|membership|account|contract)");

  /** True if the text talks about cancelling. Used for the document-wide auto-renewal check. */
  public static boolean mentionsCancellation(String text) {
    return CANCELLATION_WORDS.matcher(text.toLowerCase(Locale.ROOT)).find();
  }

  /**
   * Rates one clause.
   *
   * @param clauseText the text of the clause the finding came from
   * @param documentMentionsCancellation whether anywhere in the document tells the user how to
   *     cancel
   */
  public static Assessment assess(
      Category category, String clauseText, boolean documentMentionsCancellation) {
    String text = clauseText.toLowerCase(Locale.ROOT);
    return switch (category) {
      case AUTO_RENEWAL -> autoRenewal(text, documentMentionsCancellation);
      case CANCELLATION -> cancellation(text);
      case PRICE_CHANGES -> priceChanges(text);
      case DATA_SHARING -> dataSharing(text);
      case ARBITRATION -> arbitration(text);
      case LIABILITY -> liability(text);
    };
  }

  private static boolean has(Pattern pattern, String text) {
    return pattern.matcher(text).find();
  }

  private static Severity lower(Severity severity, int steps) {
    int index = Math.max(0, severity.ordinal() - steps);
    return Severity.values()[index];
  }

  private static Assessment result(Severity base, List<String> reasons, List<String> safeguards) {
    return new Assessment(
        lower(base, safeguards.size()), List.copyOf(reasons), List.copyOf(safeguards));
  }

  // ---- auto renewal ----

  private static final Pattern NO_AUTO_RENEWAL =
      Pattern.compile(
          "(?:not|never|no)\\s+(?:be\\s+)?(?:automatically\\s+)?renew|does not auto|"
              + "will not (?:be )?(?:automatically )?(?:renew|extended)");
  private static final Pattern RENEWAL_REMINDER =
      Pattern.compile(
          "(?:remind|notify|notice|email|inform)[^.]{0,60}before[^.]{0,40}renew|"
              + "renewal (?:reminder|notice)");

  private static Assessment autoRenewal(String text, boolean documentMentionsCancellation) {
    List<String> reasons = new ArrayList<>();
    List<String> safeguards = new ArrayList<>();
    if (has(NO_AUTO_RENEWAL, text)) {
      reasons.add("NO_AUTO_RENEWAL");
      return result(Severity.LOW, reasons, safeguards);
    }
    reasons.add("AUTO_RENEWS");
    boolean cancellable = documentMentionsCancellation || mentionsCancellation(text);
    if (!cancellable) {
      reasons.add("NO_CANCELLATION_TERMS");
    }
    if (has(RENEWAL_REMINDER, text)) {
      safeguards.add("RENEWAL_REMINDER");
    }
    return result(autoRenewal(true, cancellable), reasons, safeguards);
  }

  // ---- cancellation ----

  private static final Pattern NOTICE_DAYS =
      Pattern.compile(
          "(\\d{1,3})[- ](day|month)s?['’]?\\s+(?:written |prior |advance )?(?:notice|period)|"
              + "(?:notice|period) of (?:at least )?(\\d{1,3}) (day|month)s?|"
              + "at least (\\d{1,3}) (day|month)s?");
  private static final Pattern CANCELLATION_FEE =
      Pattern.compile(
          "(?:cancell?ation|early[- ]termination|exit) (?:fee|charge|penalt)|forfeit|"
              + "non-?refundable|no refunds?|not (?:be )?refund");
  private static final Pattern RESTRICTED_CHANNEL =
      Pattern.compile(
          "(?:registered|certified|recorded) (?:post|mail)|signed (?:letter|form)|in person|"
              + "by (?:phone|telephone|fax)|(?:call|visit) (?:our|us|the)|in writing");
  private static final Pattern FREE_CANCELLATION =
      Pattern.compile(
          "cancel (?:at any time|anytime|any time)|without (?:any )?(?:penalty|fee|charge)|"
              + "no (?:cancell?ation )?(?:fee|penalty)");

  private static int noticeDays(String text) {
    Matcher m = NOTICE_DAYS.matcher(text);
    int longest = 0;
    while (m.find()) {
      for (int g = 1; g <= 5; g += 2) {
        if (m.group(g) != null) {
          int amount = Integer.parseInt(m.group(g));
          int days = m.group(g + 1).startsWith("month") ? amount * 30 : amount;
          longest = Math.max(longest, days);
        }
      }
    }
    return longest;
  }

  private static Assessment cancellation(String text) {
    List<String> reasons = new ArrayList<>();
    List<String> safeguards = new ArrayList<>();
    if (noticeDays(text) >= 30) {
      reasons.add("LONG_NOTICE_PERIOD");
    }
    if (has(CANCELLATION_FEE, text)) {
      reasons.add("CANCELLATION_FEE");
    }
    if (has(RESTRICTED_CHANNEL, text)) {
      reasons.add("RESTRICTED_CANCELLATION_CHANNEL");
    }
    if (has(FREE_CANCELLATION, text)) {
      safeguards.add("FREE_CANCELLATION");
    }
    Severity base =
        reasons.size() >= 2 ? Severity.HIGH : reasons.size() == 1 ? Severity.MEDIUM : Severity.LOW;
    return result(base, reasons, safeguards);
  }

  // ---- price changes ----

  private static final Pattern UNILATERAL =
      Pattern.compile(
          "at any time|from time to time|whenever (?:we|it)|sole discretion|"
              + "without (?:prior |advance )?notice");
  private static final Pattern NO_NOTICE =
      Pattern.compile("without (?:any )?(?:prior |advance )?notice");
  private static final Pattern ADVANCE_NOTICE =
      Pattern.compile(
          "\\d{1,3}[- ]days?['’]?\\s+(?:prior |advance |written )?notice|"
              + "(?:notify|inform|email)[^.]{0,50}(?:in advance|before)|advance notice|prior notice");
  private static final Pattern RIGHT_TO_CANCEL =
      Pattern.compile(
          "(?:you may|you can|right to) (?:cancel|terminate|reject|decline)|unless you cancel|"
              + "if you do not agree");

  private static Assessment priceChanges(String text) {
    List<String> reasons = new ArrayList<>();
    List<String> safeguards = new ArrayList<>();
    boolean unilateral = has(UNILATERAL, text);
    reasons.add(unilateral ? "UNILATERAL_PRICE_CHANGE" : "PRICE_MAY_CHANGE");
    if (has(ADVANCE_NOTICE, NO_NOTICE.matcher(text).replaceAll(""))) {
      safeguards.add("ADVANCE_NOTICE");
    }
    if (has(RIGHT_TO_CANCEL, text)) {
      safeguards.add("RIGHT_TO_CANCEL");
    }
    return result(unilateral ? Severity.HIGH : Severity.MEDIUM, reasons, safeguards);
  }

  // ---- data sharing ----

  private static final Pattern NEGATED_SHARING =
      Pattern.compile(
          "(?:do not|don't|never|will not|won't|does not) (?:sell|share|rent|disclose)");
  private static final Pattern SELLS =
      Pattern.compile("\\b(?:sell|sells|selling|sale of|rent|rents)\\b");
  private static final Pattern SHARES =
      Pattern.compile(
          "\\b(?:share|shares|sharing|disclose|transfer|provide|give|make available)\\b");
  private static final Pattern THIRD_PARTIES =
      Pattern.compile("third[- ]part|advertis|data brokers?|marketing");
  private static final Pattern AFFILIATES =
      Pattern.compile("affiliates|partners|service providers|subsidiaries");
  private static final Pattern CONSENT =
      Pattern.compile(
          "(?:with|only with|upon) your (?:explicit |prior |express )?consent|"
              + "only if you (?:agree|consent|opt in)|opt[- ]in");
  private static final Pattern OPT_OUT =
      Pattern.compile("opt[- ]out|you (?:may|can) (?:object|withdraw|decline)");

  private static Assessment dataSharing(String text) {
    List<String> reasons = new ArrayList<>();
    List<String> safeguards = new ArrayList<>();
    boolean negated = has(NEGATED_SHARING, text);
    String positive = NEGATED_SHARING.matcher(text).replaceAll("");

    Severity base;
    boolean sells = has(SELLS, positive);
    boolean shares = has(SHARES, positive);
    if (sells) {
      reasons.add("SELLS_DATA");
      base = Severity.HIGH;
    } else if (shares && has(THIRD_PARTIES, positive)) {
      reasons.add("SHARES_WITH_THIRD_PARTIES");
      base = Severity.HIGH;
    } else if (shares && has(AFFILIATES, positive)) {
      reasons.add("SHARES_WITH_AFFILIATES");
      base = Severity.MEDIUM;
    } else {
      reasons.add(negated ? "NO_SHARING_STATED" : "DATA_MENTIONED");
      base = Severity.LOW;
    }
    if (base != Severity.LOW) {
      if (has(CONSENT, text)) {
        safeguards.add("CONSENT_REQUIRED");
      }
      if (has(OPT_OUT, text)) {
        safeguards.add("OPT_OUT_AVAILABLE");
      }
    }
    return result(base, reasons, safeguards);
  }

  // ---- arbitration ----

  private static final Pattern BINDING =
      Pattern.compile(
          "binding arbitration|mandatory arbitration|"
              + "(?:resolved|settled|decided)[^.]{0,30}(?:by|through|in) (?:binding )?arbitration|"
              + "arbitration (?:is|shall be) (?:mandatory|final|binding)|final and binding");
  private static final Pattern WAIVER =
      Pattern.compile(
          "waive[^.]{0,80}(?:class|jury|collective)|class[- ]action waiver|no class actions?|"
              + "(?:not|never) (?:participate|join|bring)[^.]{0,40}class|jury trial");
  private static final Pattern ARBITRATION_ESCAPE =
      Pattern.compile(
          "opt[- ]out|small claims|you (?:may|can) (?:choose|elect) (?:to )?(?:go to )?court");

  private static Assessment arbitration(String text) {
    List<String> reasons = new ArrayList<>();
    List<String> safeguards = new ArrayList<>();
    boolean binding = has(BINDING, text);
    boolean waiver = has(WAIVER, text);
    if (binding) {
      reasons.add("BINDING_ARBITRATION");
    }
    if (waiver) {
      reasons.add("WAIVES_CLASS_OR_JURY");
    }
    if (has(ARBITRATION_ESCAPE, text)) {
      safeguards.add("OPT_OUT_OR_SMALL_CLAIMS");
    }
    Severity base =
        binding && waiver ? Severity.HIGH : binding || waiver ? Severity.MEDIUM : Severity.LOW;
    if (reasons.isEmpty()) {
      reasons.add("ARBITRATION_MENTIONED");
    }
    return result(base, reasons, safeguards);
  }

  // ---- liability ----

  private static final Pattern INDEMNITY = Pattern.compile("indemnif|hold harmless");
  private static final Pattern WAIVES_NEGLIGENCE =
      Pattern.compile(
          "(?:caused by|arising (?:out of|from)|resulting from|due to|including)[^.]{0,60}\\bnegligence");
  private static final Pattern EXCLUDES_LIABILITY =
      Pattern.compile(
          "(?:not|never) be liable for any|in no event[^.]{0,80}liable|no liability|"
              + "exclude[sd]? all liability|disclaim(?:s)? (?:all )?(?:liability|warrant)");
  private static final Pattern LIABILITY_CAP =
      Pattern.compile(
          "liability[^.]{0,60}(?:limited to|shall not exceed|will not exceed|capped)|"
              + "(?:limited|capped) to (?:the )?(?:fees|amount)|maximum (?:aggregate )?liability|"
              + "total liability");
  private static final Pattern AS_IS = Pattern.compile("\\bas[- ]is\\b|without (?:any )?warrant");
  private static final Pattern CARVE_OUT =
      Pattern.compile(
          "gross negligence|fraud|death or personal injury|"
              + "nothing in (?:this|these)[^.]{0,80}(?:exclude|limit)|"
              + "(?:except|unless)[^.]{0,40}(?:required|prohibited) by law");
  private static final Pattern MUTUAL =
      Pattern.compile("each party|either party|both parties|mutual");

  private static Assessment liability(String text) {
    List<String> reasons = new ArrayList<>();
    List<String> safeguards = new ArrayList<>();
    boolean severe = false;
    if (has(INDEMNITY, text)) {
      reasons.add("INDEMNITY");
      severe = true;
    }
    if (has(WAIVES_NEGLIGENCE, text)) {
      reasons.add("WAIVES_NEGLIGENCE");
      severe = true;
    }
    boolean moderate = false;
    if (has(EXCLUDES_LIABILITY, text)) {
      reasons.add("EXCLUDES_LIABILITY");
      moderate = true;
    }
    if (has(LIABILITY_CAP, text)) {
      reasons.add("LIABILITY_CAP");
      moderate = true;
    }
    if (has(AS_IS, text)) {
      reasons.add("AS_IS");
      moderate = true;
    }
    if (reasons.isEmpty()) {
      reasons.add("LIABILITY_MENTIONED");
    }
    if (has(CARVE_OUT, text)) {
      safeguards.add("CARVE_OUT");
    }
    if (has(MUTUAL, text)) {
      safeguards.add("MUTUAL");
    }
    Severity base = severe ? Severity.HIGH : moderate ? Severity.MEDIUM : Severity.LOW;
    return result(base, reasons, safeguards);
  }
}

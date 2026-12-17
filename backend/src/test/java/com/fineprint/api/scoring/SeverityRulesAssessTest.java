package com.fineprint.api.scoring;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

/** One group of tests per category: the base risk, then each safeguard lowering it. */
class SeverityRulesAssessTest {

  private static Assessment assess(Category category, String text) {
    return SeverityRules.assess(category, text, false);
  }

  private static Severity severity(Category category, String text) {
    return assess(category, text).severity();
  }

  // ---- auto renewal ----

  @Test
  void autoRenewalWithoutAnyCancellationTermsIsHigh() {
    Assessment a =
        assess(Category.AUTO_RENEWAL, "Your subscription renews automatically each year.");
    assertThat(a.severity()).isEqualTo(Severity.HIGH);
    assertThat(a.reasons()).contains("AUTO_RENEWS", "NO_CANCELLATION_TERMS");
  }

  @Test
  void autoRenewalIsMediumWhenTheDocumentExplainsCancellation() {
    assertThat(
            SeverityRules.assess(Category.AUTO_RENEWAL, "It renews automatically each year.", true)
                .severity())
        .isEqualTo(Severity.MEDIUM);
    assertThat(
            severity(
                Category.AUTO_RENEWAL, "Renews automatically unless you cancel before the date."))
        .isEqualTo(Severity.MEDIUM);
  }

  @Test
  void aRenewalReminderLowersAutoRenewalByOneStep() {
    Assessment a =
        assess(
            Category.AUTO_RENEWAL,
            "It renews automatically. We will email you a reminder before it renews.");
    assertThat(a.severity()).isEqualTo(Severity.MEDIUM);
    assertThat(a.safeguards()).containsExactly("RENEWAL_REMINDER");
  }

  @Test
  void aPlanThatDoesNotRenewIsLow() {
    assertThat(severity(Category.AUTO_RENEWAL, "The plan does not renew automatically."))
        .isEqualTo(Severity.LOW);
  }

  // ---- cancellation ----

  @Test
  void plainCancellationIsLow() {
    assertThat(severity(Category.CANCELLATION, "You may cancel by logging in to your account."))
        .isEqualTo(Severity.LOW);
    assertThat(severity(Category.CANCELLATION, "Give 7 days notice.")).isEqualTo(Severity.LOW);
  }

  @Test
  void oneObstacleIsMediumAndTwoAreHigh() {
    assertThat(severity(Category.CANCELLATION, "Cancellation requires 60 days notice."))
        .isEqualTo(Severity.MEDIUM);
    assertThat(severity(Category.CANCELLATION, "Fees are non-refundable once paid."))
        .isEqualTo(Severity.MEDIUM);
    assertThat(
            severity(
                Category.CANCELLATION,
                "To cancel you must send a signed letter by registered post and give a 60-day notice period."))
        .isEqualTo(Severity.HIGH);
  }

  @Test
  void monthsAreCountedAsThirtyDays() {
    assertThat(severity(Category.CANCELLATION, "Give 2 months notice by phone."))
        .isEqualTo(Severity.HIGH);
  }

  @Test
  void freeCancellationLowersTheSeverity() {
    Assessment a = assess(Category.CANCELLATION, "Cancel at any time. Fees are non-refundable.");
    assertThat(a.severity()).isEqualTo(Severity.LOW);
    assertThat(a.safeguards()).containsExactly("FREE_CANCELLATION");
  }

  // ---- price changes ----

  @Test
  void aUnilateralPriceChangeIsHigh() {
    Assessment a =
        assess(Category.PRICE_CHANGES, "We may change our prices at any time without notice.");
    assertThat(a.severity()).isEqualTo(Severity.HIGH);
    assertThat(a.reasons()).containsExactly("UNILATERAL_PRICE_CHANGE");
    assertThat(a.safeguards()).isEmpty(); // "without notice" is not advance notice
  }

  @Test
  void advanceNoticeAndARightToCancelEachLowerPriceChanges() {
    assertThat(
            severity(
                Category.PRICE_CHANGES,
                "We may change our prices at any time and will give 30 days notice."))
        .isEqualTo(Severity.MEDIUM);
    assertThat(
            severity(
                Category.PRICE_CHANGES,
                "We may change prices at any time with 30 days notice, and you may cancel if you do not agree."))
        .isEqualTo(Severity.LOW);
  }

  @Test
  void aPossiblePriceChangeWithoutUnilateralWordsIsMedium() {
    assertThat(severity(Category.PRICE_CHANGES, "Fees may increase when your plan renews."))
        .isEqualTo(Severity.MEDIUM);
  }

  // ---- data sharing ----

  @Test
  void sellingOrSharingWithThirdPartiesIsHigh() {
    assertThat(severity(Category.DATA_SHARING, "We sell your personal information to advertisers."))
        .isEqualTo(Severity.HIGH);
    assertThat(severity(Category.DATA_SHARING, "We share your data with third parties."))
        .isEqualTo(Severity.HIGH);
  }

  @Test
  void sharingWithAffiliatesIsMedium() {
    assertThat(severity(Category.DATA_SHARING, "We may share your usage data with our affiliates."))
        .isEqualTo(Severity.MEDIUM);
  }

  @Test
  void consentAndOptOutLowerDataSharingButOnlyWhenTheyAreGranted() {
    assertThat(
            severity(
                Category.DATA_SHARING, "We share data with third parties only with your consent."))
        .isEqualTo(Severity.MEDIUM);
    assertThat(
            severity(
                Category.DATA_SHARING,
                "We share data with third parties only with your consent. You may opt out at any time."))
        .isEqualTo(Severity.LOW);
    assertThat(
            severity(
                Category.DATA_SHARING, "We share data with third parties without your consent."))
        .isEqualTo(Severity.HIGH);
  }

  @Test
  void aPromiseNotToShareIsLow() {
    assertThat(
            severity(Category.DATA_SHARING, "We do not sell or share your personal information."))
        .isEqualTo(Severity.LOW);
    assertThat(
            severity(
                Category.DATA_SHARING,
                "We do not sell your data but we share it with advertising partners."))
        .isEqualTo(Severity.HIGH);
  }

  // ---- arbitration ----

  @Test
  void bindingArbitrationWithAWaiverIsHigh() {
    Assessment a =
        assess(
            Category.ARBITRATION,
            "Disputes are resolved only by binding arbitration. You waive your right to a jury trial and to join a class action.");
    assertThat(a.severity()).isEqualTo(Severity.HIGH);
    assertThat(a.reasons()).containsExactly("BINDING_ARBITRATION", "WAIVES_CLASS_OR_JURY");
  }

  @Test
  void bindingArbitrationAloneOrAWaiverAloneIsMedium() {
    assertThat(
            severity(Category.ARBITRATION, "Any dispute will be settled by binding arbitration."))
        .isEqualTo(Severity.MEDIUM);
    assertThat(
            severity(
                Category.ARBITRATION,
                "You may not bring a class action against us. You waive class actions."))
        .isEqualTo(Severity.MEDIUM);
  }

  @Test
  void anOptOutOrSmallClaimsRightLowersArbitration() {
    assertThat(
            severity(
                Category.ARBITRATION,
                "Disputes go to binding arbitration, but you may opt out within 30 days."))
        .isEqualTo(Severity.LOW);
    assertThat(
            severity(
                Category.ARBITRATION,
                "Binding arbitration with a class action waiver applies; small claims court is still available."))
        .isEqualTo(Severity.MEDIUM);
  }

  @Test
  void justMentioningArbitrationIsLow() {
    assertThat(severity(Category.ARBITRATION, "The arbitration rules are published on our site."))
        .isEqualTo(Severity.LOW);
  }

  // ---- liability ----

  @Test
  void indemnityOrWaivingNegligenceIsHigh() {
    assertThat(severity(Category.LIABILITY, "You agree to indemnify the club against all claims."))
        .isEqualTo(Severity.HIGH);
    assertThat(
            severity(
                Category.LIABILITY,
                "You are responsible for all losses, including those caused by our negligence."))
        .isEqualTo(Severity.HIGH);
  }

  @Test
  void exclusionsCapsAndAsIsAreMedium() {
    assertThat(
            severity(
                Category.LIABILITY,
                "We will not be liable for any indirect damages. Our total liability is limited to the fees you paid."))
        .isEqualTo(Severity.MEDIUM);
    assertThat(severity(Category.LIABILITY, "The service is provided as is."))
        .isEqualTo(Severity.MEDIUM);
  }

  @Test
  void carveOutsAndMutualityLowerLiability() {
    Assessment carved =
        assess(
            Category.LIABILITY,
            "We are not liable for any damages, except for fraud or gross negligence.");
    assertThat(carved.severity()).isEqualTo(Severity.LOW);
    assertThat(carved.safeguards()).containsExactly("CARVE_OUT");

    assertThat(
            severity(
                Category.LIABILITY,
                "Each party agrees to indemnify the other for third-party claims."))
        .isEqualTo(Severity.MEDIUM);
  }

  // ---- shared behaviour ----

  @Test
  void safeguardsNeverLowerSeverityBelowLow() {
    Assessment a =
        assess(
            Category.LIABILITY,
            "Each party is not liable for any loss, except for fraud or gross negligence.");
    assertThat(a.severity()).isEqualTo(Severity.LOW);
  }
}

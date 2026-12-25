package com.fineprint.api.library;

import com.fineprint.api.analysis.AnalysisService;
import com.fineprint.api.analysis.Finding;
import com.fineprint.api.explanation.Explanation;
import com.fineprint.api.explanation.ExplanationService;
import java.time.Clock;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * JSON downloads for the signed-in user: one report, or everything stored. Both carry the
 * classifier and ruleset versions and the legal disclaimer. The user id comes from the token, and
 * someone else's analysis gives the same 404 as a missing one.
 */
@RestController
@RequestMapping("/api/v1/me")
public class ReportController {

  public record Report(
      SavedSummary summary,
      String disclaimer,
      List<Finding> findings,
      List<Explanation> explanations) {}

  public record DataExport(
      String email, Instant exportedAt, String disclaimer, List<Report> analyses) {}

  private final LibraryRepository library;
  private final ExplanationService explanations;
  private final Clock clock;

  public ReportController(LibraryRepository library, ExplanationService explanations, Clock clock) {
    this.library = library;
    this.explanations = explanations;
    this.clock = clock;
  }

  @GetMapping("/analyses/{id}/report.json")
  public ResponseEntity<Report> report(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID id) {
    SavedSummary summary =
        library.find(userId(jwt), id).orElseThrow(LibraryController.NotFound::new);
    if (!summary.readable()) {
      throw new UnreadableAnalysisException();
    }
    return download("fineprint-report-" + id + ".json", report(summary));
  }

  @GetMapping("/export")
  public ResponseEntity<DataExport> export(@AuthenticationPrincipal Jwt jwt) {
    List<Report> all =
        library.listAll(userId(jwt)).stream().map(this::reportOrPlaceholder).toList();
    return download(
        "fineprint-export.json",
        new DataExport(
            jwt.getClaimAsString("email"), clock.instant(), AnalysisService.DISCLAIMER, all));
  }

  /** Throws {@link UnreadableAnalysisException} when the evidence cannot be decrypted. */
  private Report report(SavedSummary summary) {
    List<Finding> findings = library.findings(summary.id());
    return new Report(
        summary, AnalysisService.DISCLAIMER, findings, explanations.forFindings(findings));
  }

  /**
   * The export lists everything stored. An analysis that cannot be read is still listed, with its
   * score and dates and no text, so one bad row does not stop the person from exporting the rest.
   */
  private Report reportOrPlaceholder(SavedSummary summary) {
    if (summary.readable()) {
      try {
        return report(summary);
      } catch (UnreadableAnalysisException e) {
        // Listed as unreadable below.
      }
    }
    return new Report(summary.unreadable(), AnalysisService.DISCLAIMER, List.of(), List.of());
  }

  private static <T> ResponseEntity<T> download(String filename, T body) {
    return ResponseEntity.ok()
        .header(
            HttpHeaders.CONTENT_DISPOSITION,
            ContentDisposition.attachment().filename(filename).build().toString())
        .body(body);
  }

  private static UUID userId(Jwt jwt) {
    return UUID.fromString(jwt.getSubject());
  }
}

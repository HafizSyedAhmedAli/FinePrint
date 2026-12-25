package com.fineprint.api.library;

import com.fineprint.api.analysis.AnalysisResult;
import com.fineprint.api.analysis.AnalysisService;
import com.fineprint.api.analysis.Finding;
import com.fineprint.api.common.ApiException;
import com.fineprint.api.explanation.Explanation;
import com.fineprint.api.explanation.ExplanationService;
import com.fineprint.api.ingestion.IngestionService;
import com.fineprint.api.ingestion.SourceType;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/**
 * The signed-in user's saved results. The user id always comes from the verified token, never from
 * the request. Saving analyses the text again on the server, so a client cannot store a made-up
 * score.
 */
@RestController
@RequestMapping("/api/v1/me")
public class LibraryController {

  public record SaveRequest(
      @NotBlank @Size(max = 200) String title,
      @NotNull SourceType sourceType,
      @NotBlank @Size(max = 400_000) String text) {}

  public record SavedId(UUID id) {}

  public record LibraryPage(List<SavedSummary> items, int page, int size, long total) {}

  public record SavedDetail(
      SavedSummary summary, List<Finding> findings, List<Explanation> explanations) {}

  static class NotFound extends ApiException {
    NotFound() {
      super(HttpStatus.NOT_FOUND, "Analysis not found");
    }
  }

  private final LibraryRepository library;
  private final IngestionService ingestion;
  private final AnalysisService analysis;
  private final ExplanationService explanations;

  public LibraryController(
      LibraryRepository library,
      IngestionService ingestion,
      AnalysisService analysis,
      ExplanationService explanations) {
    this.library = library;
    this.ingestion = ingestion;
    this.analysis = analysis;
    this.explanations = explanations;
  }

  @PostMapping(path = "/analyses", consumes = MediaType.APPLICATION_JSON_VALUE)
  @ResponseStatus(HttpStatus.CREATED)
  @Transactional
  public SavedId save(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody SaveRequest request) {
    AnalysisResult result = analysis.analyze(ingestion.fromText(request.text()));
    UUID id = UUID.randomUUID();
    library.insert(id, userId(jwt), request.title().strip(), request.sourceType(), result);
    return new SavedId(id);
  }

  @GetMapping("/analyses")
  public LibraryPage list(
      @AuthenticationPrincipal Jwt jwt,
      @RequestParam(defaultValue = "0") int page,
      @RequestParam(defaultValue = "10") int size) {
    int safePage = Math.max(0, page);
    int safeSize = Math.clamp(size, 1, 50);
    UUID user = userId(jwt);
    return new LibraryPage(
        library.list(user, safeSize, (long) safePage * safeSize),
        safePage,
        safeSize,
        library.count(user));
  }

  /**
   * Someone else's analysis gives the same 404 as a missing one. One that cannot be decrypted gives
   * 409 with a message, so the page can say so and offer to delete it.
   */
  @GetMapping("/analyses/{id}")
  public SavedDetail get(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID id) {
    SavedSummary summary = library.find(userId(jwt), id).orElseThrow(NotFound::new);
    if (!summary.readable()) {
      throw new UnreadableAnalysisException();
    }
    List<Finding> findings = library.findings(id);
    return new SavedDetail(summary, findings, explanations.forFindings(findings));
  }

  @DeleteMapping("/analyses/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void delete(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID id) {
    if (!library.delete(userId(jwt), id)) {
      throw new NotFound();
    }
  }

  /** Erases everything saved. The account itself stays. */
  @DeleteMapping("/data")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void deleteMyData(@AuthenticationPrincipal Jwt jwt) {
    library.deleteAll(userId(jwt));
  }

  private static UUID userId(Jwt jwt) {
    return UUID.fromString(jwt.getSubject());
  }
}

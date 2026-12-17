package com.fineprint.api.analysis;

import com.fineprint.api.explanation.ExplanationService;
import com.fineprint.api.ingestion.DocumentController.TextRequest;
import com.fineprint.api.ingestion.IngestedDocument;
import com.fineprint.api.ingestion.IngestionService;
import jakarta.validation.Valid;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

/**
 * Analyses a PDF or pasted text and returns the score and the findings with their evidence. Open to
 * anonymous users. Nothing is stored yet: saving results to a user's library comes in a later
 * phase.
 */
@RestController
@RequestMapping("/api/v1/analyses")
public class AnalysisController {

  private final IngestionService ingestion;
  private final AnalysisService analysis;

  private final ExplanationService explanations;

  public AnalysisController(
      IngestionService ingestion, AnalysisService analysis, ExplanationService explanations) {
    this.ingestion = ingestion;
    this.analysis = analysis;
    this.explanations = explanations;
  }

  @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
  public AnalysisResult analyzeFile(@RequestParam("file") MultipartFile file) {
    return explain(ingestion.fromFile(file));
  }

  @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
  public AnalysisResult analyzeText(@Valid @RequestBody TextRequest request) {
    return explain(ingestion.fromText(request.text()));
  }

  private AnalysisResult explain(IngestedDocument document) {
    AnalysisResult result = analysis.analyze(document);
    return result.withExplanations(explanations.forFindings(result.findings()));
  }
}

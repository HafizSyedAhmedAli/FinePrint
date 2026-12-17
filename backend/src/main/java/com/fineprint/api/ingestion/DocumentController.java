package com.fineprint.api.ingestion;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.List;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

/**
 * Reads a document and shows how it was split into clauses, without analysing or storing it. Open
 * to anonymous users. The analysis endpoint in the next phase reuses {@link IngestionService}.
 */
@RestController
@RequestMapping("/api/v1/documents")
public class DocumentController {

  public record TextRequest(@NotBlank @Size(max = 400_000) String text) {}

  public record PreviewResponse(
      SourceType sourceType,
      String textHash,
      Integer pageCount,
      int characterCount,
      String text,
      List<Clause> clauses) {

    static PreviewResponse from(IngestedDocument document) {
      return new PreviewResponse(
          document.sourceType(),
          document.textHash(),
          document.pageCount(),
          document.text().length(),
          document.text(),
          document.clauses());
    }
  }

  private final IngestionService ingestion;

  public DocumentController(IngestionService ingestion) {
    this.ingestion = ingestion;
  }

  @PostMapping(path = "/preview", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
  public PreviewResponse previewFile(@RequestParam("file") MultipartFile file) {
    return PreviewResponse.from(ingestion.fromFile(file));
  }

  @PostMapping(path = "/preview", consumes = MediaType.APPLICATION_JSON_VALUE)
  public PreviewResponse previewText(@Valid @RequestBody TextRequest request) {
    return PreviewResponse.from(ingestion.fromText(request.text()));
  }
}

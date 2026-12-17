package com.fineprint.api.ingestion;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.util.unit.DataSize;
import org.springframework.web.multipart.MultipartFile;

/**
 * Turns an uploaded PDF or pasted text into normalised text plus clauses. Nothing is stored, and
 * the document text must never be logged: log sizes and outcomes only.
 */
@Service
public class IngestionService {

  private static final String PDF_CONTENT_TYPE = "application/pdf";

  private final IngestionProperties props;
  private final PdfTextExtractor pdfExtractor;

  public IngestionService(IngestionProperties props, PdfTextExtractor pdfExtractor) {
    this.props = props;
    this.pdfExtractor = pdfExtractor;
  }

  public IngestedDocument fromText(String raw) {
    if (raw == null || raw.isBlank()) {
      throw new IngestionExceptions.EmptyInput();
    }
    // Normalising only shrinks text, so this cheap check stops huge input before any real work.
    if (raw.length() > props.maxTextChars() * 2L) {
      throw new IngestionExceptions.TextTooLong(props.maxTextChars());
    }
    return build(SourceType.TEXT, raw, null);
  }

  public IngestedDocument fromFile(MultipartFile file) {
    if (file == null || file.isEmpty()) {
      throw new IngestionExceptions.EmptyInput();
    }
    // The content type and file name come from the client, so the PDF header is checked as well.
    if (!PDF_CONTENT_TYPE.equalsIgnoreCase(file.getContentType())) {
      throw new IngestionExceptions.UnsupportedFileType();
    }
    if (file.getSize() > props.maxFileSize().toBytes()) {
      throw new IngestionExceptions.FileTooLarge(describe(props.maxFileSize()));
    }
    byte[] bytes;
    try {
      bytes = file.getBytes();
    } catch (IOException e) {
      throw new IngestionExceptions.InvalidPdf("The file could not be read");
    }
    PdfTextExtractor.ExtractedPdf pdf = pdfExtractor.extract(bytes);
    return build(SourceType.PDF, pdf.text(), pdf.pageCount());
  }

  private IngestedDocument build(SourceType source, String raw, Integer pageCount) {
    String text = TextNormalizer.normalize(raw);
    if (text.length() > props.maxTextChars()) {
      throw new IngestionExceptions.TextTooLong(props.maxTextChars());
    }
    if (text.length() < props.minTextChars()) {
      throw new IngestionExceptions.NoReadableText(
          source == SourceType.PDF
              ? "No readable text was found. Scanned or image-only PDFs are not supported."
              : "The text is too short to analyse");
    }
    List<Clause> clauses = ClauseSegmenter.segment(text);
    if (clauses.isEmpty()) {
      throw new IngestionExceptions.NoReadableText("No clauses could be found in the text");
    }
    return new IngestedDocument(source, text, sha256(text), pageCount, clauses);
  }

  private static String describe(DataSize size) {
    long kilobytes = size.toKilobytes();
    return kilobytes % 1024 == 0 ? kilobytes / 1024 + " MB" : kilobytes + " KB";
  }

  private static String sha256(String text) {
    try {
      MessageDigest digest = MessageDigest.getInstance("SHA-256");
      return HexFormat.of().formatHex(digest.digest(text.getBytes(StandardCharsets.UTF_8)));
    } catch (NoSuchAlgorithmException e) {
      throw new IllegalStateException("SHA-256 is always available", e);
    }
  }
}

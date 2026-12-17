package com.fineprint.api.ingestion;

import com.fineprint.api.common.ApiException;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.encryption.InvalidPasswordException;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Component;

/** Reads the text layer of a PDF with Apache PDFBox. Scanned PDFs have none and are rejected. */
@Component
public class PdfTextExtractor {

  /** The PDF spec allows some bytes before the header, but only within the first 1024. */
  private static final int HEADER_WINDOW = 1024;

  private static final String HEADER = "%PDF-";

  public record ExtractedPdf(String text, int pageCount) {}

  private final IngestionProperties props;

  public PdfTextExtractor(IngestionProperties props) {
    this.props = props;
  }

  public ExtractedPdf extract(byte[] bytes) {
    if (!looksLikePdf(bytes)) {
      throw new IngestionExceptions.InvalidPdf("The file is not a valid PDF");
    }
    try (PDDocument document = Loader.loadPDF(bytes)) {
      int pages = document.getNumberOfPages();
      if (pages > props.maxPages()) {
        throw new IngestionExceptions.TooManyPages(props.maxPages());
      }
      PDFTextStripper stripper = new PDFTextStripper();
      stripper.setSortByPosition(true);
      return new ExtractedPdf(stripper.getText(document), pages);
    } catch (InvalidPasswordException e) {
      throw new IngestionExceptions.InvalidPdf("Password-protected PDFs are not supported");
    } catch (ApiException e) {
      throw e;
    } catch (IOException | RuntimeException e) {
      // PDFBox sometimes throws unchecked exceptions on damaged files. The message may contain
      // parts of the file, so it is deliberately not passed on or logged.
      throw new IngestionExceptions.InvalidPdf("The PDF could not be read");
    }
  }

  private static boolean looksLikePdf(byte[] bytes) {
    int window = Math.min(bytes.length, HEADER_WINDOW);
    String start = new String(bytes, 0, window, StandardCharsets.ISO_8859_1);
    return start.contains(HEADER);
  }
}

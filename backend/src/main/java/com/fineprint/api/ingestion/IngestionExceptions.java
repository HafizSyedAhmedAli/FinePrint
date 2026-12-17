package com.fineprint.api.ingestion;

import com.fineprint.api.common.ApiException;
import org.springframework.http.HttpStatus;

public final class IngestionExceptions {

  private IngestionExceptions() {}

  public static final class EmptyInput extends ApiException {
    public EmptyInput() {
      super(HttpStatus.BAD_REQUEST, "Provide a PDF file or some text to analyse");
    }
  }

  public static final class UnsupportedFileType extends ApiException {
    public UnsupportedFileType() {
      super(HttpStatus.UNSUPPORTED_MEDIA_TYPE, "Only PDF files are supported");
    }
  }

  public static final class FileTooLarge extends ApiException {
    public FileTooLarge(String limit) {
      super(HttpStatus.CONTENT_TOO_LARGE, "The file is larger than the " + limit + " limit");
    }
  }

  public static final class TooManyPages extends ApiException {
    public TooManyPages(int maxPages) {
      super(HttpStatus.CONTENT_TOO_LARGE, "The PDF has more than " + maxPages + " pages");
    }
  }

  public static final class TextTooLong extends ApiException {
    public TextTooLong(int maxChars) {
      super(HttpStatus.CONTENT_TOO_LARGE, "The text is longer than " + maxChars + " characters");
    }
  }

  public static final class InvalidPdf extends ApiException {
    public InvalidPdf(String message) {
      super(HttpStatus.UNPROCESSABLE_ENTITY, message);
    }
  }

  public static final class NoReadableText extends ApiException {
    public NoReadableText(String message) {
      super(HttpStatus.UNPROCESSABLE_ENTITY, message);
    }
  }
}

package com.fineprint.api.library;

import com.fineprint.api.common.ApiException;
import org.springframework.http.HttpStatus;

/** A saved analysis exists but its encrypted text cannot be read. Deleting it still works. */
class UnreadableAnalysisException extends ApiException {

  UnreadableAnalysisException() {
    super(
        HttpStatus.CONFLICT,
        "This saved analysis cannot be opened. It was saved with a different encryption key or"
            + " the data is damaged. You can still delete it.");
  }
}

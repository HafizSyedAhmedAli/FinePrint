package com.fineprint.api.crypto;

/**
 * A stored value could not be decrypted: it was saved with a different key, the data is damaged, or
 * it was moved to another row. It is an {@link IllegalStateException}, so code that already catches
 * that keeps working. The message never contains the value or the key.
 */
public class UnreadableValueException extends IllegalStateException {

  public UnreadableValueException(String message, Throwable cause) {
    super(message, cause);
  }
}

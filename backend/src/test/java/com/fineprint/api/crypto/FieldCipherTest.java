package com.fineprint.api.crypto;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.Base64;
import org.junit.jupiter.api.Test;

class FieldCipherTest {

  private static final String KEY = Base64.getEncoder().encodeToString(new byte[32]);
  private static final String OTHER_KEY =
      Base64.getEncoder().encodeToString("another-key-of-32-bytes-01234567".getBytes());

  private final FieldCipher cipher = new FieldCipher(new CryptoProperties(KEY));

  @Test
  void decryptingGivesBackTheOriginalText() {
    String text = "We sell your personal information to advertisers.";

    String stored = cipher.encrypt(text, "analysis-1");

    assertThat(stored).startsWith("enc:v1:").doesNotContain("advertisers");
    assertThat(cipher.decrypt(stored, "analysis-1")).isEqualTo(text);
  }

  @Test
  void worksForUrduAndEmptyText() {
    assertThat(cipher.decrypt(cipher.encrypt("یہ معاہدہ خود بخود تجدید ہوتا ہے", "x"), "x"))
        .isEqualTo("یہ معاہدہ خود بخود تجدید ہوتا ہے");
    assertThat(cipher.decrypt(cipher.encrypt("", "x"), "x")).isEmpty();
  }

  @Test
  void theSameTextEncryptsDifferentlyEachTime() {
    assertThat(cipher.encrypt("same", "x")).isNotEqualTo(cipher.encrypt("same", "x"));
  }

  @Test
  void aValueCannotBeMovedToAnotherContext() {
    String stored = cipher.encrypt("secret", "analysis-1");

    assertThatThrownBy(() -> cipher.decrypt(stored, "analysis-2"))
        .isInstanceOf(IllegalStateException.class);
  }

  @Test
  void aChangedValueIsRejected() {
    String stored = cipher.encrypt("secret", "x");
    char last = stored.charAt(stored.length() - 5);
    String tampered =
        stored.substring(0, stored.length() - 5)
            + (last == 'A' ? 'B' : 'A')
            + stored.substring(stored.length() - 4);

    assertThatThrownBy(() -> cipher.decrypt(tampered, "x"))
        .isInstanceOf(IllegalStateException.class);
  }

  @Test
  void aDifferentKeyCannotRead() {
    String stored = cipher.encrypt("secret", "x");
    FieldCipher other = new FieldCipher(new CryptoProperties(OTHER_KEY));

    assertThatThrownBy(() -> other.decrypt(stored, "x")).isInstanceOf(IllegalStateException.class);
  }

  @Test
  void aValueSavedWithAnotherKeyIsReportedAsUnreadable() {
    String stored = cipher.encrypt("secret", "x");
    FieldCipher other = new FieldCipher(new CryptoProperties(OTHER_KEY));

    assertThatThrownBy(() -> other.decrypt(stored, "x"))
        .isInstanceOf(UnreadableValueException.class)
        .isInstanceOf(IllegalStateException.class);
  }

  @Test
  void damagedStoredValuesAreUnreadableNotUnexpectedErrors() {
    assertThatThrownBy(() -> cipher.decrypt("enc:v1:!!!not-base64!!!", "x"))
        .isInstanceOf(UnreadableValueException.class);
    assertThatThrownBy(() -> cipher.decrypt("enc:v1:AAAA", "x"))
        .isInstanceOf(UnreadableValueException.class);
  }

  @Test
  void errorsNeverContainTheSecretText() {
    String stored = cipher.encrypt("zebra-marker-9c1", "x");

    assertThatThrownBy(() -> cipher.decrypt(stored, "wrong"))
        .hasMessageNotContaining("zebra-marker-9c1");
  }

  @Test
  void textSavedBeforeEncryptionStaysReadable() {
    assertThat(cipher.decrypt("plain old evidence", "x")).isEqualTo("plain old evidence");
  }

  @Test
  void refusesAKeyThatIsNotThirtyTwoBytes() {
    String shortKey = Base64.getEncoder().encodeToString(new byte[16]);

    assertThatThrownBy(() -> new FieldCipher(new CryptoProperties(shortKey)))
        .isInstanceOf(IllegalStateException.class)
        .hasMessageContaining("32 bytes");
    assertThatThrownBy(() -> new FieldCipher(new CryptoProperties("not base64 !!")))
        .isInstanceOf(IllegalStateException.class);
  }
}

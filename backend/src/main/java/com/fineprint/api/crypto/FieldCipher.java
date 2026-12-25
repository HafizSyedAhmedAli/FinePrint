package com.fineprint.api.crypto;

import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.SecureRandom;
import java.util.Base64;
import javax.crypto.Cipher;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.stereotype.Component;

/**
 * Encrypts single text fields before they are stored (AES-256-GCM). Every value gets its own random
 * nonce, and the "context" (for example the id of the analysis a value belongs to) is bound into
 * the encryption, so a stored value cannot be copied onto another row without being noticed.
 *
 * <p>A stored value looks like {@code enc:v1:<base64 of nonce + ciphertext + tag>}. The version in
 * the prefix is there so the format or key can change later. Text without the prefix is returned as
 * it is, so rows saved before encryption was added stay readable.
 */
@Component
public class FieldCipher {

  static final String PREFIX = "enc:v1:";
  private static final int KEY_BYTES = 32;
  private static final int NONCE_BYTES = 12;
  private static final int TAG_BITS = 128;

  private final SecretKeySpec key;
  private final SecureRandom random = new SecureRandom();

  public FieldCipher(CryptoProperties properties) {
    byte[] raw;
    try {
      raw = Base64.getDecoder().decode(properties.dataKey().strip());
    } catch (IllegalArgumentException e) {
      throw new IllegalStateException("app.crypto.data-key must be base64 text", e);
    }
    if (raw.length != KEY_BYTES) {
      throw new IllegalStateException(
          "app.crypto.data-key must decode to exactly 32 bytes, but it is " + raw.length);
    }
    this.key = new SecretKeySpec(raw, "AES");
  }

  public String encrypt(String plain, String context) {
    try {
      byte[] nonce = new byte[NONCE_BYTES];
      random.nextBytes(nonce);
      Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
      cipher.init(Cipher.ENCRYPT_MODE, key, new GCMParameterSpec(TAG_BITS, nonce));
      cipher.updateAAD(context.getBytes(StandardCharsets.UTF_8));
      byte[] encrypted = cipher.doFinal(plain.getBytes(StandardCharsets.UTF_8));
      byte[] stored =
          ByteBuffer.allocate(nonce.length + encrypted.length).put(nonce).put(encrypted).array();
      return PREFIX + Base64.getEncoder().encodeToString(stored);
    } catch (GeneralSecurityException e) {
      throw new IllegalStateException("Could not encrypt a value", e);
    }
  }

  /**
   * @throws UnreadableValueException when the value cannot be read with this key
   */
  public String decrypt(String stored, String context) {
    if (!stored.startsWith(PREFIX)) {
      return stored;
    }
    try {
      byte[] all = Base64.getDecoder().decode(stored.substring(PREFIX.length()));
      if (all.length < NONCE_BYTES + TAG_BITS / 8) {
        throw new UnreadableValueException("Stored value is too short to be valid", null);
      }
      Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
      cipher.init(Cipher.DECRYPT_MODE, key, new GCMParameterSpec(TAG_BITS, all, 0, NONCE_BYTES));
      cipher.updateAAD(context.getBytes(StandardCharsets.UTF_8));
      byte[] plain = cipher.doFinal(all, NONCE_BYTES, all.length - NONCE_BYTES);
      return new String(plain, StandardCharsets.UTF_8);
    } catch (GeneralSecurityException | IllegalArgumentException e) {
      // The message never contains the value or the key.
      throw new UnreadableValueException("Could not decrypt a stored value", e);
    }
  }
}

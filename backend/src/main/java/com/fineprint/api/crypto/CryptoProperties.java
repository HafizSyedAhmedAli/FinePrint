package com.fineprint.api.crypto;

import jakarta.validation.constraints.NotBlank;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

/**
 * {@code dataKey} is a base64 text of exactly 32 random bytes (an AES-256 key). There is no
 * default: the app refuses to start without it, so data is never stored with a missing key.
 */
@Validated
@ConfigurationProperties(prefix = "app.crypto")
public record CryptoProperties(@NotBlank String dataKey) {}

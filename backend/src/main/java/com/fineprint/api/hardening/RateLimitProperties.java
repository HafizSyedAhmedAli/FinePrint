package com.fineprint.api.hardening;

import jakarta.validation.constraints.Min;
import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;
import org.springframework.validation.annotation.Validated;

/**
 * Limits per client and window. {@code authLimit} covers register, login and refresh; {@code
 * analysisLimit} covers the endpoints that read and analyse documents. {@code trustForwardedFor}
 * must only be true when every request comes through our own proxy, because otherwise a client
 * could invent its address.
 */
@Validated
@ConfigurationProperties(prefix = "app.rate-limit")
public record RateLimitProperties(
    @DefaultValue("true") boolean enabled,
    @DefaultValue("false") boolean trustForwardedFor,
    @DefaultValue("1m") Duration window,
    @DefaultValue("10") @Min(1) int authLimit,
    @DefaultValue("20") @Min(1) int analysisLimit) {}

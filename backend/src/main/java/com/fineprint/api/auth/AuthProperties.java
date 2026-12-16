package com.fineprint.api.auth;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties(prefix = "app.auth")
public record AuthProperties(
    @NotBlank @Size(min = 32) String jwtSecret,
    @DefaultValue("15m") Duration accessTokenTtl,
    @DefaultValue("14d") Duration refreshTokenTtl,
    @DefaultValue("true") boolean cookieSecure,
    @DefaultValue("5") @Min(1) int maxFailedLogins,
    @DefaultValue("15m") Duration lockDuration) {}

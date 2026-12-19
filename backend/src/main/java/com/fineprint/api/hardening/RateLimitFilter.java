package com.fineprint.api.hardening;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Slows down repeated requests from one client. It runs before Spring Security so a flood of bad
 * requests is turned away cheaply. Only POST requests to the login and analysis endpoints are
 * counted; everything else passes straight through. Nothing about the request body is read.
 */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 10)
@ConditionalOnProperty(name = "app.rate-limit.enabled", havingValue = "true", matchIfMissing = true)
public class RateLimitFilter extends OncePerRequestFilter {

  private static final String AUTH_PREFIX = "/api/v1/auth/";
  private static final String[] ANALYSIS_PATHS = {
    "/api/v1/analyses", "/api/v1/documents/preview", "/api/v1/me/analyses"
  };

  private final RateLimitProperties properties;
  private final Clock clock;
  private final FixedWindowRateLimiter limiter;

  public RateLimitFilter(RateLimitProperties properties, Clock clock) {
    this.properties = properties;
    this.clock = clock;
    this.limiter = new FixedWindowRateLimiter(properties.window());
  }

  @Override
  protected void doFilterInternal(
      HttpServletRequest request, HttpServletResponse response, FilterChain chain)
      throws ServletException, IOException {
    String bucket = bucketFor(request);
    if (bucket == null) {
      chain.doFilter(request, response);
      return;
    }
    int limit = bucket.equals("auth") ? properties.authLimit() : properties.analysisLimit();
    FixedWindowRateLimiter.Decision decision =
        limiter.tryAcquire(bucket + "|" + clientAddress(request), limit, clock.instant());
    if (decision.allowed()) {
      chain.doFilter(request, response);
      return;
    }
    response.setStatus(429);
    response.setHeader("Retry-After", Long.toString(decision.retryAfterSeconds()));
    response.setContentType(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
    response.setCharacterEncoding(StandardCharsets.UTF_8.name());
    response
        .getWriter()
        .write(
            "{\"title\":\"Too Many Requests\",\"status\":429,"
                + "\"detail\":\"Too many requests. Please wait a moment and try again.\"}");
  }

  private static String bucketFor(HttpServletRequest request) {
    if (!HttpMethod.POST.matches(request.getMethod())) {
      return null;
    }
    String path = request.getRequestURI();
    if (path.startsWith(AUTH_PREFIX) && !path.equals(AUTH_PREFIX + "logout")) {
      return "auth";
    }
    for (String analysisPath : ANALYSIS_PATHS) {
      if (path.equals(analysisPath)) {
        return "analysis";
      }
    }
    return null;
  }

  /**
   * The caller's address. Behind our own proxy the last X-Forwarded-For entry is the one the proxy
   * added, so that is the one to trust; earlier entries can be written by the client.
   */
  private String clientAddress(HttpServletRequest request) {
    if (properties.trustForwardedFor()) {
      String forwarded = request.getHeader("X-Forwarded-For");
      if (StringUtils.hasText(forwarded)) {
        String[] parts = forwarded.split(",");
        return parts[parts.length - 1].strip();
      }
    }
    return request.getRemoteAddr();
  }
}

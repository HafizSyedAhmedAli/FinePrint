package com.fineprint.api.auth;

import com.fineprint.api.user.Role;
import com.fineprint.api.user.User;
import com.fineprint.api.user.UserRepository;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Locale;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

  /** bcrypt only looks at the first 72 bytes of a password. */
  private static final int BCRYPT_MAX_BYTES = 72;

  private final UserRepository users;
  private final RefreshTokenRepository refreshTokens;
  private final PasswordEncoder passwordEncoder;
  private final JwtService jwtService;
  private final AuthProperties props;
  private final Clock clock;

  /** Compared against when the email is unknown, so both failures take the same time. */
  private final String dummyHash;

  public AuthService(
      UserRepository users,
      RefreshTokenRepository refreshTokens,
      PasswordEncoder passwordEncoder,
      JwtService jwtService,
      AuthProperties props,
      Clock clock) {
    this.users = users;
    this.refreshTokens = refreshTokens;
    this.passwordEncoder = passwordEncoder;
    this.jwtService = jwtService;
    this.props = props;
    this.clock = clock;
    this.dummyHash = passwordEncoder.encode("timing-equaliser");
  }

  /** The result of a successful login or refresh. */
  public record Session(User user, String accessToken, String refreshToken) {}

  @Transactional
  public User register(String rawEmail, String password) {
    if (!fitsBcrypt(password)) {
      throw new AuthExceptions.InvalidPassword("Password must be at most 72 bytes");
    }
    String email = normalise(rawEmail);
    if (users.existsByEmail(email)) {
      throw new AuthExceptions.EmailAlreadyUsed();
    }
    User user = User.create(email, passwordEncoder.encode(password), Role.USER, clock.instant());
    try {
      return users.saveAndFlush(user);
    } catch (DataIntegrityViolationException e) {
      throw new AuthExceptions.EmailAlreadyUsed();
    }
  }

  /** Failed attempts must be saved even though an exception is thrown, hence noRollbackFor. */
  @Transactional(noRollbackFor = AuthExceptions.InvalidCredentials.class)
  public Session login(String rawEmail, String password) {
    Instant now = clock.instant();
    User user = users.findByEmail(normalise(rawEmail)).orElse(null);
    if (user == null) {
      safeMatches(password, dummyHash);
      throw new AuthExceptions.InvalidCredentials();
    }
    if (user.isLockedAt(now)) {
      long seconds = Math.max(1, Duration.between(now, user.getLockedUntil()).toSeconds());
      throw new AuthExceptions.AccountLocked(seconds);
    }
    if (!safeMatches(password, user.getPasswordHash())) {
      user.recordFailedLogin(now, props.maxFailedLogins(), props.lockDuration());
      throw new AuthExceptions.InvalidCredentials();
    }
    user.recordSuccessfulLogin();
    return newSession(user, now);
  }

  /**
   * Swaps a valid refresh token for a new pair. Presenting a token that was already used means it
   * may have been stolen, so every token of that user is revoked. noRollbackFor keeps that
   * revocation even though an exception is thrown.
   */
  @Transactional(noRollbackFor = AuthExceptions.InvalidRefreshToken.class)
  public Session refresh(String rawToken) {
    if (rawToken == null || rawToken.isBlank()) {
      throw new AuthExceptions.InvalidRefreshToken();
    }
    Instant now = clock.instant();
    RefreshToken stored =
        refreshTokens
            .findByTokenHash(RefreshToken.hash(rawToken))
            .orElseThrow(AuthExceptions.InvalidRefreshToken::new);
    if (stored.isRevoked()) {
      refreshTokens.revokeAllForUser(stored.getUserId());
      throw new AuthExceptions.InvalidRefreshToken();
    }
    if (stored.isExpiredAt(now)) {
      throw new AuthExceptions.InvalidRefreshToken();
    }
    User user =
        users.findById(stored.getUserId()).orElseThrow(AuthExceptions.InvalidRefreshToken::new);
    stored.revoke();
    return newSession(user, now);
  }

  @Transactional
  public void logout(String rawToken) {
    if (rawToken == null || rawToken.isBlank()) {
      return;
    }
    refreshTokens.findByTokenHash(RefreshToken.hash(rawToken)).ifPresent(RefreshToken::revoke);
  }

  private Session newSession(User user, Instant now) {
    String rawRefreshToken = RefreshToken.generateRawToken();
    refreshTokens.save(
        RefreshToken.issue(
            user.getId(), RefreshToken.hash(rawRefreshToken), now, props.refreshTokenTtl()));
    return new Session(user, jwtService.issueAccessToken(user, now), rawRefreshToken);
  }

  private static String normalise(String email) {
    return email.trim().toLowerCase(Locale.ROOT);
  }

  private static boolean fitsBcrypt(String password) {
    return password.getBytes(StandardCharsets.UTF_8).length <= BCRYPT_MAX_BYTES;
  }

  private boolean safeMatches(String password, String hash) {
    return fitsBcrypt(password) && passwordEncoder.matches(password, hash);
  }
}

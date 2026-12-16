package com.fineprint.api.user;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Duration;
import java.time.Instant;
import java.util.UUID;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "users")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class User {

  @Id private UUID id;

  @Column(nullable = false)
  private String email;

  @Column(name = "password", nullable = false)
  private String passwordHash;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false)
  private Role role;

  @Column(name = "created_at", nullable = false, updatable = false)
  private Instant createdAt;

  @Column(name = "failed_login_attempts", nullable = false)
  private int failedLoginAttempts;

  @Column(name = "locked_until")
  private Instant lockedUntil;

  public static User create(String email, String passwordHash, Role role, Instant now) {
    User user = new User();
    user.id = UUID.randomUUID();
    user.email = email;
    user.passwordHash = passwordHash;
    user.role = role;
    user.createdAt = now;
    return user;
  }

  public boolean isLockedAt(Instant now) {
    return lockedUntil != null && lockedUntil.isAfter(now);
  }

  /** Counts a failed login and locks the account once the limit is reached. */
  public void recordFailedLogin(Instant now, int maxAttempts, Duration lockDuration) {
    failedLoginAttempts++;
    if (failedLoginAttempts >= maxAttempts) {
      lockedUntil = now.plus(lockDuration);
      failedLoginAttempts = 0;
    }
  }

  public void recordSuccessfulLogin() {
    failedLoginAttempts = 0;
    lockedUntil = null;
  }
}

package com.fineprint.api.auth;

import com.fineprint.api.user.UserResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

  public record RegisterRequest(
      @NotBlank @Email @Size(max = 255) String email,
      @NotBlank @Size(min = 10, max = 72) String password) {}

  public record LoginRequest(
      @NotBlank @Email @Size(max = 255) String email, @NotBlank @Size(max = 128) String password) {}

  private final AuthService auth;
  private final AuthCookies cookies;

  public AuthController(AuthService auth, AuthCookies cookies) {
    this.auth = auth;
    this.cookies = cookies;
  }

  @PostMapping(path = "/register", consumes = MediaType.APPLICATION_JSON_VALUE)
  @ResponseStatus(HttpStatus.CREATED)
  public UserResponse register(@Valid @RequestBody RegisterRequest request) {
    return UserResponse.from(auth.register(request.email(), request.password()));
  }

  @PostMapping(path = "/login", consumes = MediaType.APPLICATION_JSON_VALUE)
  public ResponseEntity<UserResponse> login(@Valid @RequestBody LoginRequest request) {
    AuthService.Session session = auth.login(request.email(), request.password());
    return ResponseEntity.ok()
        .headers(sessionCookies(session))
        .body(UserResponse.from(session.user()));
  }

  @PostMapping("/refresh")
  public ResponseEntity<Void> refresh(
      @CookieValue(name = AuthCookies.REFRESH, required = false) String refreshToken) {
    AuthService.Session session = auth.refresh(refreshToken);
    return ResponseEntity.noContent().headers(sessionCookies(session)).build();
  }

  @PostMapping("/logout")
  public ResponseEntity<Void> logout(
      @CookieValue(name = AuthCookies.REFRESH, required = false) String refreshToken) {
    auth.logout(refreshToken);
    HttpHeaders headers = new HttpHeaders();
    headers.add(HttpHeaders.SET_COOKIE, cookies.clearAccess().toString());
    headers.add(HttpHeaders.SET_COOKIE, cookies.clearRefresh().toString());
    return ResponseEntity.noContent().headers(headers).build();
  }

  private HttpHeaders sessionCookies(AuthService.Session session) {
    HttpHeaders headers = new HttpHeaders();
    headers.add(HttpHeaders.SET_COOKIE, cookies.access(session.accessToken()).toString());
    headers.add(HttpHeaders.SET_COOKIE, cookies.refresh(session.refreshToken()).toString());
    return headers;
  }
}

package com.fineprint.api.auth;

import com.fineprint.api.user.User;
import java.time.Instant;
import java.util.List;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;

@Service
public class JwtService {

  private static final String ISSUER = "fineprint-api";

  private final JwtEncoder encoder;
  private final AuthProperties props;

  public JwtService(JwtEncoder encoder, AuthProperties props) {
    this.encoder = encoder;
    this.props = props;
  }

  /** Short-lived signed token holding the user id, email and role. */
  public String issueAccessToken(User user, Instant now) {
    JwtClaimsSet claims =
        JwtClaimsSet.builder()
            .issuer(ISSUER)
            .subject(user.getId().toString())
            .issuedAt(now)
            .expiresAt(now.plus(props.accessTokenTtl()))
            .claim("email", user.getEmail())
            .claim("roles", List.of(user.getRole().name()))
            .build();
    JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();
    return encoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
  }
}

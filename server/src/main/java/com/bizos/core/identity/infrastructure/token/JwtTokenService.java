package com.bizos.core.identity.infrastructure.token;

import com.bizos.core.identity.domain.model.User;
import com.bizos.core.identity.domain.model.UserSession;
import com.bizos.core.identity.infrastructure.config.JwtProperties;
import org.springframework.security.oauth2.jose.jws.SignatureAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Objects;
import java.util.UUID;

@Service
public class JwtTokenService {

    private final JwtEncoder jwtEncoder;
    private final JwtProperties properties;

    public JwtTokenService(
            JwtEncoder jwtEncoder,
            JwtProperties properties
    ) {
        this.jwtEncoder = jwtEncoder;
        this.properties = properties;
    }

    public AccessToken generate(
            User user,
            UserSession session
    ) {
        if (!user.canLogin()) {
            throw new IllegalStateException(
                    "User cannot login"
            );
        }

        if (!session.isActive()) {
            throw new IllegalStateException(
                    "Session is not active"
            );
        }

        if (user.getId() == null
                || session.getId() == null
                || !Objects.equals(
                        session.getUser().getId(),
                        user.getId()
                )) {
            throw new IllegalArgumentException(
                    "Invalid user session"
            );
        }

        Instant issuedAt = Instant.now();

        Instant expiresAt = issuedAt.plus(
                properties.accessTokenTtl()
        );

        if (expiresAt.isAfter(session.getExpiresAt())) {
            expiresAt = session.getExpiresAt();
        }

        if (!expiresAt.isAfter(issuedAt)) {
            throw new IllegalStateException(
                    "Session has expired"
            );
        }

        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer(properties.issuer())
                .subject(user.getPublicId())
                .audience(List.of(properties.audience()))
                .issuedAt(issuedAt)
                .expiresAt(expiresAt)
                .id(UUID.randomUUID().toString())
                .claim("sid", session.getPublicId())
                .claim("token_type", "access")
                .build();

        JwsHeader header = JwsHeader
                .with(SignatureAlgorithm.RS256)
                .keyId("bizos-rsa-v1")
                .build();

        String token = jwtEncoder.encode(
                JwtEncoderParameters.from(header, claims)
        ).getTokenValue();

        return new AccessToken(
                token,
                "Bearer",
                Duration.between(
                        issuedAt,
                        expiresAt
                ).toSeconds(),
                expiresAt
        );
    }
}
package com.bizos.core.identity.infrastructure.token;

import com.nimbusds.jose.jwk.JWKSet;
import com.nimbusds.jose.jwk.RSAKey;
import com.nimbusds.jose.jwk.source.ImmutableJWKSet;
import com.nimbusds.jose.proc.SecurityContext;

import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import org.springframework.security.oauth2.jose.jws.SignatureAlgorithm;
import org.springframework.security.oauth2.jwt.*;

import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.interfaces.RSAPrivateKey;
import java.security.interfaces.RSAPublicKey;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

class JwtCryptographicTest {

    private static JwtEncoder encoder;
    private static JwtDecoder decoder;

    @BeforeAll
    static void setUp() throws Exception {
        KeyPairGenerator generator =
                KeyPairGenerator.getInstance("RSA");

        generator.initialize(3072);

        KeyPair keyPair = generator.generateKeyPair();

        RSAPublicKey publicKey =
                (RSAPublicKey) keyPair.getPublic();

        RSAPrivateKey privateKey =
                (RSAPrivateKey) keyPair.getPrivate();

        RSAKey rsaKey = new RSAKey.Builder(publicKey)
                .privateKey(privateKey)
                .keyID("bizos-test-key")
                .build();

        ImmutableJWKSet<SecurityContext> jwkSource =
                new ImmutableJWKSet<>(
                        new JWKSet(rsaKey)
                );

        encoder = new NimbusJwtEncoder(jwkSource);

        NimbusJwtDecoder jwtDecoder =
                NimbusJwtDecoder
                        .withPublicKey(publicKey)
                        .signatureAlgorithm(
                                SignatureAlgorithm.RS256
                        )
                        .build();

        jwtDecoder.setJwtValidator(
                JwtValidators.createDefaultWithIssuer(
                        "bizos"
                )
        );

        decoder = jwtDecoder;
    }

    @Test
    void shouldSignAndVerifyJwt() {
        String token = createToken(
                "bizos",
                Instant.now().plusSeconds(900)
        );

        Jwt jwt = decoder.decode(token);

        assertNotNull(jwt);

        assertEquals(
                "RS256",
                jwt.getHeaders().get("alg")
        );
    }

    @Test
    void shouldPreserveJwtClaims() {
        String token = createToken(
                "bizos",
                Instant.now().plusSeconds(900)
        );

        Jwt jwt = decoder.decode(token);

        assertEquals(
                "bizos",
                jwt.getClaimAsString("iss")
        );

        assertEquals(
                "user-public-id",
                jwt.getSubject()
        );

        assertEquals(
                List.of("bizos-api"),
                jwt.getAudience()
        );

        assertEquals(
                "session-public-id",
                jwt.getClaimAsString("sid")
        );

        assertEquals(
                "access",
                jwt.getClaimAsString("token_type")
        );

        assertNotNull(jwt.getId());
        assertNotNull(jwt.getIssuedAt());
        assertNotNull(jwt.getExpiresAt());
    }

    @Test
    void shouldRejectInvalidIssuer() {
        String token = createToken(
                "invalid-issuer",
                Instant.now().plusSeconds(900)
        );

        assertThrows(
                JwtException.class,
                () -> decoder.decode(token)
        );
    }

    @Test
    void shouldRejectExpiredToken() {
        String token = createToken(
                "bizos",
                Instant.now().minusSeconds(120)
        );

        assertThrows(
                JwtException.class,
                () -> decoder.decode(token)
        );
    }

    @Test
    void shouldRejectTamperedSignature() {
        String token = createToken(
                "bizos",
                Instant.now().plusSeconds(900)
        );

        String[] parts = token.split("\\.");

        String signature = parts[2];

        char replacement =
                signature.charAt(0) == 'A' ? 'B' : 'A';

        String modifiedSignature =
                replacement + signature.substring(1);

        String tamperedToken =
                parts[0] + "."
                        + parts[1] + "."
                        + modifiedSignature;

        assertThrows(
                JwtException.class,
                () -> decoder.decode(tamperedToken)
        );
    }

    @Test
    void shouldRejectMalformedToken() {
        assertThrows(
                JwtException.class,
                () -> decoder.decode("invalid-jwt-token")
        );
    }

    @Test
    void shouldGenerateUniqueJwtIds() {
        Jwt first = decoder.decode(
                createToken(
                        "bizos",
                        Instant.now().plusSeconds(900)
                )
        );

        Jwt second = decoder.decode(
                createToken(
                        "bizos",
                        Instant.now().plusSeconds(900)
                )
        );

        assertNotEquals(
                first.getId(),
                second.getId()
        );
    }

    private String createToken(
            String issuer,
            Instant expiresAt
    ) {
        Instant issuedAt = Instant.now()
                .minusSeconds(300);

        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer(issuer)
                .subject("user-public-id")
                .audience(List.of("bizos-api"))
                .id(UUID.randomUUID().toString())
                .issuedAt(issuedAt)
                .expiresAt(expiresAt)
                .claim("sid", "session-public-id")
                .claim("token_type", "access")
                .build();

        JwsHeader header = JwsHeader
                .with(SignatureAlgorithm.RS256)
                .keyId("bizos-test-key")
                .build();

        return encoder.encode(
                JwtEncoderParameters.from(
                        header,
                        claims
                )
        ).getTokenValue();
    }
}
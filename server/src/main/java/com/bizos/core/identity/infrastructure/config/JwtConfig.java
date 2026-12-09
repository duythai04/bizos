package com.bizos.core.identity.infrastructure.config;

import com.bizos.core.identity.infrastructure.security.JwtIdentityValidator;
import com.bizos.core.identity.infrastructure.token.RsaKeyLoader;
import com.nimbusds.jose.jwk.JWKSet;
import com.nimbusds.jose.jwk.RSAKey;
import com.nimbusds.jose.jwk.source.ImmutableJWKSet;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.OAuth2TokenValidatorResult;
import org.springframework.security.oauth2.jose.jws.SignatureAlgorithm;
import org.springframework.security.oauth2.jwt.*;

import java.security.interfaces.RSAPrivateKey;
import java.security.interfaces.RSAPublicKey;

@Configuration
@EnableConfigurationProperties(JwtProperties.class)
public class JwtConfig {

    @Bean
    public RSAPublicKey jwtPublicKey(
            JwtProperties properties
    ) {
        RSAPublicKey key = RsaKeyLoader.loadPublicKey(
                properties.publicKey()
        );

        if (key.getModulus().bitLength() < 3072) {
            throw new IllegalStateException(
                    "RSA key must be at least 3072 bits"
            );
        }

        return key;
    }

    @Bean
    public RSAPrivateKey jwtPrivateKey(
            JwtProperties properties,
            RSAPublicKey publicKey
    ) {
        RSAPrivateKey privateKey =
                RsaKeyLoader.loadPrivateKey(
                        properties.privateKey()
                );

        if (!privateKey.getModulus()
                .equals(publicKey.getModulus())) {
            throw new IllegalStateException(
                    "RSA key pair does not match"
            );
        }

        return privateKey;
    }

    @Bean
    public JwtEncoder jwtEncoder(
            RSAPublicKey publicKey,
            RSAPrivateKey privateKey
    ) {
        RSAKey rsaKey = new RSAKey.Builder(publicKey)
                .privateKey(privateKey)
                .keyID("bizos-rsa-v1")
                .build();

        return new NimbusJwtEncoder(
                new ImmutableJWKSet<>(
                        new JWKSet(rsaKey)
                )
        );
    }

    @Bean
    public JwtDecoder jwtDecoder(
            RSAPublicKey publicKey,
            JwtProperties properties,
            JwtIdentityValidator identityValidator
    ) {
        NimbusJwtDecoder decoder =
                NimbusJwtDecoder
                        .withPublicKey(publicKey)
                        .signatureAlgorithm(
                                SignatureAlgorithm.RS256
                        )
                        .build();

        var standardValidator =
                JwtValidators.createDefaultWithIssuer(
                        properties.issuer()
                );

        decoder.setJwtValidator(jwt -> {

            var standardResult =
                    standardValidator.validate(jwt);

            if (standardResult.hasErrors()) {
                return standardResult;
            }

            if (jwt.getAudience() == null
                    || !jwt.getAudience().contains(
                            properties.audience()
                    )
                    || jwt.getExpiresAt() == null
                    || jwt.getIssuedAt() == null
                    || !jwt.getExpiresAt()
                            .isAfter(jwt.getIssuedAt())
                    || jwt.getExpiresAt().isAfter(
                            jwt.getIssuedAt().plus(
                                    properties.accessTokenTtl()
                            )
                    )
                    || !"access".equals(
                            jwt.getClaimAsString("token_type")
                    )) {

                return OAuth2TokenValidatorResult.failure(
                        new OAuth2Error(
                                "invalid_token",
                                "Invalid access token claims",
                                null
                        )
                );
            }

            return identityValidator.validate(jwt);
        });

        return decoder;
    }
}
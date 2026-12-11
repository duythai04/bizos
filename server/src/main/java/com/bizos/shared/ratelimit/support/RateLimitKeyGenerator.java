package com.bizos.shared.ratelimit.support;

import com.bizos.shared.ratelimit.config.RateLimitProperties;
import org.springframework.stereotype.Component;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.util.HexFormat;

@Component
public class RateLimitKeyGenerator {

    private static final String ALGORITHM = "HmacSHA256";

    private final RateLimitProperties properties;
    private final SecretKeySpec secretKey;

    public RateLimitKeyGenerator(
            RateLimitProperties properties
    ) {
        this.properties = properties;

        byte[] secret = HexFormat.of()
                .parseHex(properties.secret());

        this.secretKey = new SecretKeySpec(
                secret,
                ALGORITHM
        );
    }

    public String generate(
            String scope,
            String identifier
    ) {
        if (scope == null
                || !scope.matches("[a-zA-Z0-9:_-]+")) {
            throw new IllegalArgumentException(
                    "Invalid rate limit scope"
            );
        }

        if (identifier == null || identifier.isBlank()) {
            throw new IllegalArgumentException(
                    "Rate limit identifier is required"
            );
        }

        String hash = hash(
                scope + "\0" + identifier
        );

        return properties.keyPrefix()
                + ":"
                + scope
                + ":"
                + hash;
    }

    private String hash(String value) {
        try {
            Mac mac = Mac.getInstance(ALGORITHM);

            mac.init(secretKey);

            byte[] result = mac.doFinal(
                    value.getBytes(StandardCharsets.UTF_8)
            );

            return HexFormat.of().formatHex(result);

        } catch (GeneralSecurityException exception) {
            throw new IllegalStateException(
                    "Unable to generate rate limit key",
                    exception
            );
        }
    }
}
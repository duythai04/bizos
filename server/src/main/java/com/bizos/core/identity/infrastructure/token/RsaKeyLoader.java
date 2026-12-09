package com.bizos.core.identity.infrastructure.token;

import org.springframework.core.io.Resource;

import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.security.KeyFactory;
import java.security.interfaces.RSAPrivateKey;
import java.security.interfaces.RSAPublicKey;
import java.security.spec.PKCS8EncodedKeySpec;
import java.security.spec.X509EncodedKeySpec;
import java.util.Base64;

public final class RsaKeyLoader {

    private RsaKeyLoader() {
    }

    public static RSAPrivateKey loadPrivateKey(
            Resource resource
    ) {
        try {
            byte[] decoded = readPem(
                    resource,
                    "PRIVATE KEY"
            );

            PKCS8EncodedKeySpec specification =
                    new PKCS8EncodedKeySpec(decoded);

            KeyFactory factory =
                    KeyFactory.getInstance("RSA");

            return (RSAPrivateKey)
                    factory.generatePrivate(specification);

        } catch (Exception exception) {
            throw new IllegalStateException(
                    "Cannot load RSA private key",
                    exception
            );
        }
    }

    public static RSAPublicKey loadPublicKey(
            Resource resource
    ) {
        try {
            byte[] decoded = readPem(
                    resource,
                    "PUBLIC KEY"
            );

            X509EncodedKeySpec specification =
                    new X509EncodedKeySpec(decoded);

            KeyFactory factory =
                    KeyFactory.getInstance("RSA");

            return (RSAPublicKey)
                    factory.generatePublic(specification);

        } catch (Exception exception) {
            throw new IllegalStateException(
                    "Cannot load RSA public key",
                    exception
            );
        }
    }

    private static byte[] readPem(
            Resource resource,
            String type
    ) throws Exception {

        try (InputStream input = resource.getInputStream()) {

            String pem = new String(
                    input.readAllBytes(),
                    StandardCharsets.UTF_8
            );

            String content = pem
                    .replace("-----BEGIN " + type + "-----", "")
                    .replace("-----END " + type + "-----", "")
                    .replaceAll("\\s+", "");

            return Base64.getDecoder().decode(content);
        }
    }
}
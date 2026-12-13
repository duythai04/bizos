package com.bizos.core.identity.infrastructure.token;

import org.junit.jupiter.api.Test;

import java.util.HashSet;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;

class RefreshTokenSecurityTest {

    private final SecureTokenGenerator generator =
            new SecureTokenGenerator();

    private final TokenHasher hasher =
            new TokenHasher();

    @Test
    void shouldGenerateFortyThreeCharacterToken() {
        String token = generator.generate();

        assertEquals(43, token.length());
    }

    @Test
    void shouldGenerateUrlSafeToken() {
        String token = generator.generate();

        assertTrue(
                token.matches("^[A-Za-z0-9_-]{43}$")
        );
    }

    @Test
    void shouldGenerateUniqueTokens() {
        Set<String> tokens = new HashSet<>();

        for (int i = 0; i < 1000; i++) {
            assertTrue(
                    tokens.add(generator.generate())
            );
        }

        assertEquals(1000, tokens.size());
    }

    @Test
    void shouldGenerateSha256Hash() {
        String token = generator.generate();

        String hash = hasher.hash(token);

        assertEquals(64, hash.length());

        assertTrue(
                hash.matches("^[a-f0-9]{64}$")
        );
    }

    @Test
    void shouldGenerateDeterministicHash() {
        String token = generator.generate();

        assertEquals(
                hasher.hash(token),
                hasher.hash(token)
        );
    }

    @Test
    void shouldGenerateDifferentHashesForDifferentTokens() {
        String first = generator.generate();
        String second = generator.generate();

        assertNotEquals(
                hasher.hash(first),
                hasher.hash(second)
        );
    }

    @Test
    void shouldMatchKnownSha256TestVector() {
        assertEquals(
                "ba7816bf8f01cfea414140de5dae2223"
                        + "b00361a396177a9cb410ff61f20015ad",
                hasher.hash("abc")
        );
    }

    @Test
    void shouldNotStoreRawTokenAsHash() {
        String token = generator.generate();

        assertNotEquals(
                token,
                hasher.hash(token)
        );
    }
}
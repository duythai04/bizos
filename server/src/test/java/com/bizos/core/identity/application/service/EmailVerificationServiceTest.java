package com.bizos.core.identity.application.service;

import com.bizos.core.identity.domain.enums.TokenType;
import com.bizos.core.identity.domain.enums.UserStatus;
import com.bizos.core.identity.domain.model.User;
import com.bizos.core.identity.domain.model.UserActionToken;
import com.bizos.core.identity.domain.repository.UserActionTokenRepository;
import com.bizos.core.identity.domain.repository.UserRepository;
import com.bizos.core.identity.infrastructure.config.EmailVerificationProperties;
import com.bizos.core.identity.infrastructure.token.EmailVerificationResult;
import com.bizos.core.identity.infrastructure.token.SecureTokenGenerator;
import com.bizos.core.identity.infrastructure.token.TokenHasher;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class EmailVerificationServiceTest {

    private UserRepository userRepository;
    private UserActionTokenRepository tokenRepository;
    private SecureTokenGenerator tokenGenerator;
    private TokenHasher tokenHasher;
    private EmailVerificationService service;

    @BeforeEach
    void setUp() {

        userRepository = mock(UserRepository.class);
        tokenRepository = mock(UserActionTokenRepository.class);

        tokenGenerator = new SecureTokenGenerator();
        tokenHasher = new TokenHasher();

        var properties = new EmailVerificationProperties(
                Duration.ofHours(24),
                Duration.ofSeconds(60)
        );

        service = new EmailVerificationService(
                userRepository,
                tokenRepository,
                tokenGenerator,
                tokenHasher,
                properties
        );
    }

    private User createPendingUser() {

        User user = User.register(
                "verification@example.com",
                "Nguyen Van Test"
        );

        ReflectionTestUtils.setField(user, "id", 1L);

        return user;
    }

    private void mockTokenLookup(
            User user,
            UserActionToken token
    ) {

        when(tokenRepository.findUserIdByTokenHashAndTokenType(
                token.getTokenHash(),
                TokenType.EMAIL_VERIFICATION
        )).thenReturn(Optional.of(user.getId()));

        when(userRepository.findByIdForUpdate(
                user.getId()
        )).thenReturn(Optional.of(user));

        when(tokenRepository.findForUpdate(
                token.getTokenHash(),
                TokenType.EMAIL_VERIFICATION
        )).thenReturn(Optional.of(token));
    }

    @Test
    void shouldIssueVerificationToken() {

        User user = createPendingUser();

        when(userRepository.findByIdForUpdate(1L))
                .thenReturn(Optional.of(user));

        var result = service.issueToken(1L);

        assertTrue(result.isPresent());
        assertEquals(43, result.get().rawToken().length());
        assertEquals(user.getEmail(), result.get().email());
        assertTrue(result.get().expiresAt().isAfter(Instant.now()));

        verify(tokenRepository).save(
                argThat(token ->
                        token.getTokenHash().equals(
                                tokenHasher.hash(
                                        result.get().rawToken()
                                )
                        )
                        && token.getTokenType()
                                == TokenType.EMAIL_VERIFICATION
                )
        );
    }

    @Test
    void shouldRevokePreviousTokenWhenIssuingNewToken() {

        User user = createPendingUser();

        UserActionToken oldToken = UserActionToken.create(
                user,
                tokenHasher.hash(tokenGenerator.generate()),
                TokenType.EMAIL_VERIFICATION,
                Instant.now().plusSeconds(3600)
        );

        when(userRepository.findByIdForUpdate(1L))
                .thenReturn(Optional.of(user));

        when(tokenRepository.findUnusedTokensForUpdate(
                1L,
                TokenType.EMAIL_VERIFICATION
        )).thenReturn(List.of(oldToken));

        var result = service.issueToken(1L);

        assertTrue(result.isPresent());
        assertTrue(oldToken.isRevoked());

        verify(tokenRepository).save(any(UserActionToken.class));
    }

    @Test
    void shouldNotIssueTokenForActiveUser() {

        User user = createPendingUser();

        user.verifyEmail();

        when(userRepository.findByIdForUpdate(1L))
                .thenReturn(Optional.of(user));

        assertTrue(service.issueToken(1L).isEmpty());

        verify(tokenRepository, never())
                .save(any(UserActionToken.class));
    }

    @Test
    void shouldNotIssueTokenForUnknownUser() {

        when(userRepository.findByIdForUpdate(999L))
                .thenReturn(Optional.empty());

        assertTrue(service.issueToken(999L).isEmpty());

        verifyNoInteractions(tokenRepository);
    }

    @Test
    void shouldRejectMalformedToken() {

        var result = service.verifyToken("invalid-token");

        assertEquals(
                EmailVerificationResult.INVALID_TOKEN,
                result
        );

        verifyNoInteractions(tokenRepository);
    }

    @Test
    void shouldRejectUnknownToken() {

        String rawToken = tokenGenerator.generate();

        var result = service.verifyToken(rawToken);

        assertEquals(
                EmailVerificationResult.INVALID_TOKEN,
                result
        );
    }

    @Test
    void shouldVerifyEmailSuccessfully() {

        User user = createPendingUser();

        String rawToken = tokenGenerator.generate();

        UserActionToken token = UserActionToken.create(
                user,
                tokenHasher.hash(rawToken),
                TokenType.EMAIL_VERIFICATION,
                Instant.now().plusSeconds(3600)
        );

        mockTokenLookup(user, token);

        var result = service.verifyToken(rawToken);

        assertEquals(
                EmailVerificationResult.SUCCESS,
                result
        );

        assertEquals(UserStatus.ACTIVE, user.getStatus());
        assertTrue(user.isEmailVerified());
        assertTrue(token.isUsed());
        assertNotNull(user.getEmailVerifiedAt());
    }

    @Test
    void shouldRejectUsedToken() {

        User user = createPendingUser();

        String rawToken = tokenGenerator.generate();

        UserActionToken token = UserActionToken.create(
                user,
                tokenHasher.hash(rawToken),
                TokenType.EMAIL_VERIFICATION,
                Instant.now().plusSeconds(3600)
        );

        token.markAsUsed();

        mockTokenLookup(user, token);

        assertEquals(
                EmailVerificationResult.TOKEN_ALREADY_USED,
                service.verifyToken(rawToken)
        );

        assertFalse(user.isEmailVerified());
    }

    @Test
    void shouldRejectExpiredToken() {

        User user = createPendingUser();

        String rawToken = tokenGenerator.generate();

        UserActionToken token = UserActionToken.create(
                user,
                tokenHasher.hash(rawToken),
                TokenType.EMAIL_VERIFICATION,
                Instant.now().plusSeconds(3600)
        );

        ReflectionTestUtils.setField(
                token,
                "expiresAt",
                Instant.now().minusSeconds(60)
        );

        mockTokenLookup(user, token);

        assertEquals(
                EmailVerificationResult.TOKEN_EXPIRED,
                service.verifyToken(rawToken)
        );

        assertFalse(user.isEmailVerified());
    }

    @Test
    void shouldRejectRevokedToken() {

        User user = createPendingUser();

        String rawToken = tokenGenerator.generate();

        UserActionToken token = UserActionToken.create(
                user,
                tokenHasher.hash(rawToken),
                TokenType.EMAIL_VERIFICATION,
                Instant.now().plusSeconds(3600)
        );

        token.revoke();

        mockTokenLookup(user, token);

        assertEquals(
                EmailVerificationResult.TOKEN_REVOKED,
                service.verifyToken(rawToken)
        );

        assertFalse(user.isEmailVerified());
    }
}
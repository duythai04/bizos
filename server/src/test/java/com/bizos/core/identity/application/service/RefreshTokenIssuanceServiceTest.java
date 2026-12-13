package com.bizos.core.identity.application.service;

import com.bizos.core.identity.application.model.IssuedRefreshToken;
import com.bizos.core.identity.domain.model.RefreshToken;
import com.bizos.core.identity.domain.model.User;
import com.bizos.core.identity.domain.model.UserSession;
import com.bizos.core.identity.domain.repository.RefreshTokenRepository;
import com.bizos.core.identity.infrastructure.config.RefreshTokenProperties;
import com.bizos.core.identity.infrastructure.token.SecureTokenGenerator;
import com.bizos.core.identity.infrastructure.token.TokenHasher;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.time.Duration;
import java.time.Instant;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class RefreshTokenIssuanceServiceTest {

    private static final String RAW_TOKEN =
            "a".repeat(43);

    private static final String TOKEN_HASH =
            "b".repeat(64);

    private RefreshTokenRepository repository;
    private SecureTokenGenerator tokenGenerator;
    private TokenHasher tokenHasher;

    private RefreshTokenIssuanceService service;

    private User user;
    private UserSession session;

    @BeforeEach
    void setUp() {
        repository = mock(
                RefreshTokenRepository.class
        );

        tokenGenerator = mock(
                SecureTokenGenerator.class
        );

        tokenHasher = mock(TokenHasher.class);

        RefreshTokenProperties properties =
                new RefreshTokenProperties(
                        Duration.ofDays(30),
                        "BIZOS_REFRESH_TOKEN",
                        "/api/v1/auth"
                );

        service = new RefreshTokenIssuanceService(
                repository,
                tokenGenerator,
                tokenHasher,
                properties
        );

        user = mock(User.class);
        session = mock(UserSession.class);

        when(user.getId()).thenReturn(1L);
        when(user.canLogin()).thenReturn(true);

        when(session.getId()).thenReturn(100L);
        when(session.getUser()).thenReturn(user);
        when(session.isActive()).thenReturn(true);

        when(session.getExpiresAt())
                .thenReturn(
                        Instant.now().plus(
                                Duration.ofDays(30)
                        )
                );

        when(repository.existsBySessionId(100L))
                .thenReturn(false);

        when(tokenGenerator.generate())
                .thenReturn(RAW_TOKEN);

        when(tokenHasher.hash(RAW_TOKEN))
                .thenReturn(TOKEN_HASH);
    }

    @Test
    void shouldIssueInitialRefreshToken() {
        IssuedRefreshToken result =
                service.issueInitialToken(session);

        assertEquals(
                RAW_TOKEN,
                result.rawToken()
        );

        assertNotNull(result.expiresAt());
    }

    @Test
    void shouldHashRawTokenBeforePersistence() {
        service.issueInitialToken(session);

        verify(tokenHasher).hash(RAW_TOKEN);

        RefreshToken token = captureSavedToken();

        assertEquals(
                TOKEN_HASH,
                token.getTokenHash()
        );

        assertNotEquals(
                RAW_TOKEN,
                token.getTokenHash()
        );
    }

    @Test
    void shouldCreateTokenWithoutParent() {
        service.issueInitialToken(session);

        RefreshToken token = captureSavedToken();

        assertNull(token.getParentTokenId());
    }

    @Test
    void shouldAssociateTokenWithCorrectSession() {
        service.issueInitialToken(session);

        RefreshToken token = captureSavedToken();

        assertSame(session, token.getSession());
    }

    @Test
    void shouldCreateUnusedToken() {
        service.issueInitialToken(session);

        RefreshToken token = captureSavedToken();

        assertNull(token.getUsedAt());
        assertNull(token.getRevokedAt());
    }

    @Test
    void shouldLimitExpirationToSessionExpiration() {
        Instant sessionExpiration =
                Instant.now().plus(
                        Duration.ofDays(7)
                );

        when(session.getExpiresAt())
                .thenReturn(sessionExpiration);

        IssuedRefreshToken result =
                service.issueInitialToken(session);

        assertEquals(
                sessionExpiration,
                result.expiresAt()
        );

        RefreshToken token = captureSavedToken();

        assertEquals(
                sessionExpiration,
                token.getExpiresAt()
        );
    }

    @Test
    void shouldRespectConfiguredTokenTtl() {
        when(session.getExpiresAt())
                .thenReturn(
                        Instant.now().plus(
                                Duration.ofDays(60)
                        )
                );

        Instant before = Instant.now();

        IssuedRefreshToken result =
                service.issueInitialToken(session);

        Instant after = Instant.now();

        assertFalse(
                result.expiresAt().isBefore(
                        before.plus(Duration.ofDays(30))
                )
        );

        assertFalse(
                result.expiresAt().isAfter(
                        after.plus(Duration.ofDays(30))
                )
        );
    }

    @Test
    void shouldRejectNullSession() {
        assertThrows(
                NullPointerException.class,
                () -> service.issueInitialToken(null)
        );

        verifyNoInteractions(repository);
    }

    @Test
    void shouldRejectUnpersistedSession() {
        when(session.getId()).thenReturn(null);

        assertThrows(
                IllegalStateException.class,
                () -> service.issueInitialToken(session)
        );

        verifyNoInteractions(repository);
    }

    @Test
    void shouldRejectInactiveSession() {
        when(session.isActive()).thenReturn(false);

        assertThrows(
                IllegalStateException.class,
                () -> service.issueInitialToken(session)
        );

        verifyNoInteractions(repository);
    }

    @Test
    void shouldRejectExpiredSession() {
        when(session.getExpiresAt())
                .thenReturn(
                        Instant.now().minusSeconds(60)
                );

        assertThrows(
                IllegalStateException.class,
                () -> service.issueInitialToken(session)
        );

        verify(repository, never())
                .save(any(RefreshToken.class));
    }

    @Test
    void shouldRejectSessionWithoutOwner() {
        when(session.getUser()).thenReturn(null);

        assertThrows(
                IllegalStateException.class,
                () -> service.issueInitialToken(session)
        );

        verifyNoInteractions(repository);
    }

    @Test
    void shouldRejectUnpersistedUser() {
        when(user.getId()).thenReturn(null);

        assertThrows(
                IllegalStateException.class,
                () -> service.issueInitialToken(session)
        );

        verifyNoInteractions(repository);
    }

    @Test
    void shouldRejectIneligibleUser() {
        when(user.canLogin()).thenReturn(false);

        assertThrows(
                IllegalStateException.class,
                () -> service.issueInitialToken(session)
        );

        verifyNoInteractions(repository);
    }

    @Test
    void shouldRejectDuplicateInitialToken() {
        when(repository.existsBySessionId(100L))
                .thenReturn(true);

        assertThrows(
                IllegalStateException.class,
                () -> service.issueInitialToken(session)
        );

        verify(repository, never())
                .save(any(RefreshToken.class));

        verifyNoInteractions(tokenGenerator);
        verifyNoInteractions(tokenHasher);
    }

    @Test
    void shouldPropagatePersistenceFailure() {
        when(repository.save(any(RefreshToken.class)))
                .thenThrow(
                        new IllegalStateException(
                                "Persistence failed"
                        )
                );

        assertThrows(
                IllegalStateException.class,
                () -> service.issueInitialToken(session)
        );
    }

    @Test
    void shouldRejectInvalidGeneratedToken() {
        when(tokenGenerator.generate())
                .thenReturn("invalid-token");

        assertThrows(
                IllegalArgumentException.class,
                () -> service.issueInitialToken(session)
        );

        verify(repository, never())
                .save(any(RefreshToken.class));
    }

    private RefreshToken captureSavedToken() {
        ArgumentCaptor<RefreshToken> captor =
                ArgumentCaptor.forClass(
                        RefreshToken.class
                );

        verify(repository).save(captor.capture());

        return captor.getValue();
    }
}
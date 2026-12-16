package com.bizos.core.identity.integration;

import com.bizos.core.identity.api.dto.request.ResetPasswordRequest;
import com.bizos.core.identity.application.service.PasswordResetTokenService;
import com.bizos.core.identity.application.service.ResetPasswordService;
import com.bizos.core.identity.application.service.SessionRevocationService;
import com.bizos.core.identity.domain.enums.SessionStatus;
import com.bizos.core.identity.domain.enums.TokenType;
import com.bizos.core.identity.domain.model.User;
import com.bizos.core.identity.domain.model.UserCredential;
import com.bizos.core.identity.domain.model.UserSession;
import com.bizos.core.identity.domain.model.UserActionToken;
import com.bizos.core.identity.domain.model.RefreshToken;
import com.bizos.core.identity.domain.repository.UserRepository;
import com.bizos.core.identity.domain.repository.UserCredentialRepository;
import com.bizos.core.identity.domain.repository.UserSessionRepository;
import com.bizos.core.identity.domain.repository.UserActionTokenRepository;
import com.bizos.core.identity.domain.repository.RefreshTokenRepository;
import com.bizos.core.identity.infrastructure.token.SecureTokenGenerator;
import com.bizos.core.identity.infrastructure.token.TokenHasher;

import jakarta.persistence.EntityManager;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.bean.override.mockito.MockitoSpyBean;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.time.Instant;
import java.time.Duration;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@SpringBootTest
@EnabledIfEnvironmentVariable(
        named = "BIZOS_DB_TEST",
        matches = "true"
)
class PasswordResetTransactionIntegrationTest {

    private static final String OLD_PASSWORD =
            "BizOS_Rollback_Old123!";

    private static final String NEW_PASSWORD =
            "BizOS_Rollback_New456!";

    @Autowired
    private ResetPasswordService resetPasswordService;

    @Autowired
    private PasswordResetTokenService passwordResetTokenService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private UserCredentialRepository credentialRepository;

    @Autowired
    private UserSessionRepository sessionRepository;

    @Autowired
    private UserActionTokenRepository actionTokenRepository;

    @Autowired
    private RefreshTokenRepository refreshTokenRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private SecureTokenGenerator tokenGenerator;

    @Autowired
    private TokenHasher tokenHasher;

    @Autowired
    private PlatformTransactionManager transactionManager;

    @Autowired
    private EntityManager entityManager;

    @MockitoSpyBean
    private SessionRevocationService sessionRevocationService;

    private Fixture fixture;

    private Snapshot before;

    private record Fixture(
            Long userId,
            String userPublicId,
            String email,
            Long sessionId,
            Long refreshTokenId,
            String resetToken,
            Long resetTokenId,
            Long otherResetTokenId
    ) {
        @Override
        public String toString() {
            return "Fixture[REDACTED]";
        }
    }

    private record Snapshot(
            String passwordHash,
            Instant passwordChangedAt,
            Instant resetTokenUsedAt,
            Instant resetTokenRevokedAt,
            Instant otherResetTokenRevokedAt,
            SessionStatus sessionStatus,
            Instant sessionRevokedAt,
            Instant refreshTokenRevokedAt
    ) {
        @Override
        public String toString() {
            return "Snapshot[REDACTED]";
        }
    }

    private static class SimulatedFailure
            extends RuntimeException {

        SimulatedFailure() {
            super("simulated password reset transaction failure");
        }
    }

    private TransactionTemplate transactionTemplate() {
        TransactionTemplate template =
                new TransactionTemplate(transactionManager);

        template.setPropagationBehavior(
                TransactionDefinition.PROPAGATION_REQUIRES_NEW
        );

        return template;
    }

    @BeforeEach
    void setUp() {
        assertFalse(
                TransactionSynchronizationManager
                        .isActualTransactionActive()
        );

        String email = "password-reset-tx-"
                + UUID.randomUUID()
                + "@example.com";

        fixture = transactionTemplate().execute(status -> {

            User user = User.register(
                    email,
                    "BizOS Password Reset Transaction Test"
            );

            user.verifyEmail();

            user = userRepository.saveAndFlush(user);

            UserCredential credential = UserCredential.create(
                    user,
                    passwordEncoder.encode(OLD_PASSWORD)
            );

            credentialRepository.saveAndFlush(credential);

            UserSession session = UserSession.create(
                    user,
                    "127.0.0.1",
                    "BizOS-Password-Reset-Transaction-Test",
                    Instant.now().plus(Duration.ofDays(1))
            );

            session = sessionRepository.saveAndFlush(session);

            String refreshTokenHash = tokenHasher.hash(
                    tokenGenerator.generate()
            );

            RefreshToken refreshToken = RefreshToken.create(
                    session,
                    refreshTokenHash,
                    null,
                    Instant.now().plus(Duration.ofHours(12))
            );

            refreshToken = refreshTokenRepository.saveAndFlush(
                    refreshToken
            );

            var issuedToken = passwordResetTokenService
                    .issueToken(user.getId())
                    .orElseThrow();

            String rawToken = issuedToken.rawToken();

            UserActionToken resetToken = actionTokenRepository
                    .findByTokenHashAndTokenType(
                            tokenHasher.hash(rawToken),
                            TokenType.PASSWORD_RESET
                    )
                    .orElseThrow();

            UserActionToken otherToken = UserActionToken.create(
                    user,
                    tokenHasher.hash(tokenGenerator.generate()),
                    TokenType.PASSWORD_RESET,
                    Instant.now().plus(Duration.ofMinutes(10))
            );

            otherToken = actionTokenRepository.saveAndFlush(
                    otherToken
            );

            return new Fixture(
                    user.getId(),
                    user.getPublicId(),
                    email,
                    session.getId(),
                    refreshToken.getId(),
                    rawToken,
                    resetToken.getId(),
                    otherToken.getId()
            );
        });

        assertNotNull(fixture);

        before = readSnapshot();

        assertInitialState();
    }

    private Snapshot readSnapshot() {
        return transactionTemplate().execute(status ->
                readCurrentState()
        );
    }

    private Snapshot readCurrentState() {

        UserCredential credential = credentialRepository
                .findById(fixture.userId())
                .orElseThrow();

        UserActionToken resetToken = actionTokenRepository
                .findById(fixture.resetTokenId())
                .orElseThrow();

        UserActionToken otherToken = actionTokenRepository
                .findById(fixture.otherResetTokenId())
                .orElseThrow();

        UserSession session = sessionRepository
                .findById(fixture.sessionId())
                .orElseThrow();

        RefreshToken refreshToken = refreshTokenRepository
                .findById(fixture.refreshTokenId())
                .orElseThrow();

        return new Snapshot(
                credential.getPasswordHash(),
                credential.getPasswordChangedAt(),
                resetToken.getUsedAt(),
                resetToken.getRevokedAt(),
                otherToken.getRevokedAt(),
                session.getStatus(),
                session.getRevokedAt(),
                refreshToken.getRevokedAt()
        );
    }

    private void assertInitialState() {

        assertTrue(
                passwordEncoder.matches(
                        OLD_PASSWORD,
                        before.passwordHash()
                )
        );

        assertFalse(
                passwordEncoder.matches(
                        NEW_PASSWORD,
                        before.passwordHash()
                )
        );

        assertNull(before.resetTokenUsedAt());
        assertNull(before.resetTokenRevokedAt());
        assertNull(before.otherResetTokenRevokedAt());

        assertEquals(
                SessionStatus.ACTIVE,
                before.sessionStatus()
        );

        assertNull(before.sessionRevokedAt());
        assertNull(before.refreshTokenRevokedAt());
    }

    private ResetPasswordRequest resetRequest() {
        return new ResetPasswordRequest(
                fixture.resetToken(),
                NEW_PASSWORD,
                NEW_PASSWORD
        );
    }

    private void assertRollbackState() {

        Snapshot after = readSnapshot();

        assertTrue(
                before.passwordHash().equals(after.passwordHash()),
                "password hash must remain unchanged"
        );

        assertEquals(
                before.passwordChangedAt(),
                after.passwordChangedAt(),
                "password changed at must remain unchanged"
        );

        assertNull(
                after.resetTokenUsedAt(),
                "reset token must remain unused"
        );

        assertNull(
                after.resetTokenRevokedAt(),
                "reset token must remain unrevoked"
        );

        assertNull(
                after.otherResetTokenRevokedAt(),
                "other reset token revocation must be rolled back"
        );

        assertEquals(
                SessionStatus.ACTIVE,
                after.sessionStatus()
        );

        assertNull(after.sessionRevokedAt());
        assertNull(after.refreshTokenRevokedAt());

        assertTrue(
                passwordEncoder.matches(
                        OLD_PASSWORD,
                        after.passwordHash()
                )
        );

        assertFalse(
                passwordEncoder.matches(
                        NEW_PASSWORD,
                        after.passwordHash()
                )
        );

        boolean tokenValid = transactionTemplate().execute(
                status -> actionTokenRepository
                        .findById(fixture.resetTokenId())
                        .orElseThrow()
                        .isValid()
        );

        assertTrue(tokenValid);
    }

    private void assertCommittedState(Snapshot after) {

        assertFalse(
                before.passwordHash().equals(after.passwordHash()),
                "password hash must change"
        );

        assertTrue(
                after.passwordChangedAt()
                        .isAfter(before.passwordChangedAt())
        );

        assertTrue(
                passwordEncoder.matches(
                        NEW_PASSWORD,
                        after.passwordHash()
                )
        );

        assertFalse(
                passwordEncoder.matches(
                        OLD_PASSWORD,
                        after.passwordHash()
                )
        );

        assertNotNull(after.resetTokenUsedAt());
        assertNull(after.resetTokenRevokedAt());
        assertNotNull(after.otherResetTokenRevokedAt());

        assertEquals(
                SessionStatus.REVOKED,
                after.sessionStatus()
        );

        assertNotNull(after.sessionRevokedAt());
        assertNotNull(after.refreshTokenRevokedAt());
    }

    @Test
    void shouldRollbackCredentialAndTokenWhenSessionRevocationFails() {

        doAnswer(invocation -> {

            assertTrue(
                    TransactionSynchronizationManager
                            .isActualTransactionActive()
            );

            entityManager.flush();
            entityManager.clear();

            Snapshot changed = readCurrentState();

            assertTrue(
                    passwordEncoder.matches(
                            NEW_PASSWORD,
                            changed.passwordHash()
                    )
            );

            assertNotNull(changed.resetTokenUsedAt());
            assertNotNull(changed.otherResetTokenRevokedAt());

            assertEquals(
                    SessionStatus.ACTIVE,
                    changed.sessionStatus()
            );

            throw new SimulatedFailure();

        }).when(sessionRevocationService)
                .revokeAllSessions(fixture.userPublicId());

        assertThrows(
                SimulatedFailure.class,
                () -> resetPasswordService.resetPassword(
                        resetRequest()
                )
        );

        verify(sessionRevocationService, times(1))
                .revokeAllSessions(fixture.userPublicId());

        assertRollbackState();
    }

    @Test
    void shouldRollbackAllChangesAfterSessionAndRefreshTokenRevocation() {

        doAnswer(invocation -> {

            assertTrue(
                    TransactionSynchronizationManager
                            .isActualTransactionActive()
            );

            int revokedSessions =
                    (Integer) invocation.callRealMethod();

            assertEquals(1, revokedSessions);

            entityManager.flush();
            entityManager.clear();

            Snapshot changed = readCurrentState();

            assertCommittedState(changed);

            throw new SimulatedFailure();

        }).when(sessionRevocationService)
                .revokeAllSessions(fixture.userPublicId());

        assertThrows(
                SimulatedFailure.class,
                () -> resetPasswordService.resetPassword(
                        resetRequest()
                )
        );

        verify(sessionRevocationService, times(1))
                .revokeAllSessions(fixture.userPublicId());

        assertRollbackState();
    }

    @Test
    void shouldAllowPasswordResetRetryAfterTransactionRollback() {

        doThrow(new SimulatedFailure())
                .doCallRealMethod()
                .when(sessionRevocationService)
                .revokeAllSessions(fixture.userPublicId());

        assertThrows(
                SimulatedFailure.class,
                () -> resetPasswordService.resetPassword(
                        resetRequest()
                )
        );

        assertRollbackState();

        assertNotNull(
                resetPasswordService.resetPassword(
                        resetRequest()
                )
        );

        verify(sessionRevocationService, times(2))
                .revokeAllSessions(fixture.userPublicId());

        assertCommittedState(readSnapshot());
    }

    @Test
    void shouldCommitAllPasswordResetChangesOnSuccess() {

        assertNotNull(
                resetPasswordService.resetPassword(
                        resetRequest()
                )
        );

        assertCommittedState(readSnapshot());

        boolean tokenValid = transactionTemplate().execute(
                status -> actionTokenRepository
                        .findById(fixture.resetTokenId())
                        .orElseThrow()
                        .isValid()
        );

        assertFalse(tokenValid);
    }

    @AfterEach
    void cleanup() {

        if (fixture == null) {
            return;
        }

        transactionTemplate().executeWithoutResult(status -> {

            refreshTokenRepository.deleteById(
                    fixture.refreshTokenId()
            );

            refreshTokenRepository.flush();

            sessionRepository.deleteById(
                    fixture.sessionId()
            );

            sessionRepository.flush();

            actionTokenRepository.deleteById(
                    fixture.resetTokenId()
            );

            actionTokenRepository.deleteById(
                    fixture.otherResetTokenId()
            );

            actionTokenRepository.flush();

            credentialRepository.deleteById(
                    fixture.userId()
            );

            credentialRepository.flush();

            userRepository.deleteById(
                    fixture.userId()
            );

            userRepository.flush();
        });
    }
}

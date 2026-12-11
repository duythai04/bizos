package com.bizos.core.identity.application.service;

import com.bizos.core.identity.api.dto.request.RegisterRequest;
import com.bizos.core.identity.domain.enums.TokenType;
import com.bizos.core.identity.domain.model.User;
import com.bizos.core.identity.domain.repository.UserRepository;
import com.bizos.core.identity.domain.repository.UserCredentialRepository;
import com.bizos.core.identity.domain.repository.UserActionTokenRepository;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@SpringBootTest
@EnabledIfEnvironmentVariable(
        named = "BIZOS_DB_TEST",
        matches = "true"
)
class RegistrationTransactionIntegrationTest {

    @Autowired
    private RegistrationService registrationService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private UserCredentialRepository credentialRepository;

    @Autowired
    private UserActionTokenRepository tokenRepository;

    @Autowired
    private PlatformTransactionManager transactionManager;

    @MockitoBean
    private VerificationEmailService emailService;

    private String createEmail() {
        return "transaction-test-"
                + UUID.randomUUID()
                + "@example.com";
    }

    private RegisterRequest createRequest(String email) {
        return new RegisterRequest(
                "BizOS Transaction Test",
                email,
                "BizOS_TestPassword123!",
                "BizOS_TestPassword123!"
        );
    }

    private TransactionTemplate transactionTemplate() {
        return new TransactionTemplate(transactionManager);
    }

    @Test
    void shouldRollbackAllRegistrationData() {
        String email = createEmail();

        long userCountBefore = userRepository.count();
        long credentialCountBefore = credentialRepository.count();
        long tokenCountBefore = tokenRepository.count();

        transactionTemplate().executeWithoutResult(status -> {
            registrationService.register(createRequest(email));

            User user = userRepository.findByEmail(email)
                    .orElseThrow();

            assertTrue(
                    credentialRepository.existsById(user.getId())
            );

            assertEquals(
                    1,
                    tokenRepository
                            .findAllByUserIdAndTokenTypeAndUsedAtIsNullAndRevokedAtIsNull(
                                    user.getId(),
                                    TokenType.EMAIL_VERIFICATION
                            )
                            .size()
            );

            verifyNoInteractions(emailService);

            status.setRollbackOnly();
        });

        assertFalse(userRepository.existsByEmail(email));

        assertEquals(
                userCountBefore,
                userRepository.count()
        );

        assertEquals(
                credentialCountBefore,
                credentialRepository.count()
        );

        assertEquals(
                tokenCountBefore,
                tokenRepository.count()
        );

        verifyNoInteractions(emailService);
    }

    @Test
    void shouldNotSendEmailBeforeTransactionCommit() {
        String email = createEmail();

        try {
            transactionTemplate().executeWithoutResult(status -> {
                registrationService.register(
                        createRequest(email)
                );

                assertTrue(
                        userRepository.existsByEmail(email)
                );

                verifyNoInteractions(emailService);
            });

            verify(emailService, times(1))
                    .send(any());

        } finally {
            cleanup(email);
        }
    }

    @Test
    void shouldPersistAllRegistrationDataAfterCommit() {
        String email = createEmail();

        try {
            registrationService.register(
                    createRequest(email)
            );

            User user = userRepository.findByEmail(email)
                    .orElseThrow();

            assertTrue(
                    credentialRepository.existsById(user.getId())
            );

            assertEquals(
                    1,
                    tokenRepository
                            .findAllByUserIdAndTokenTypeAndUsedAtIsNullAndRevokedAtIsNull(
                                    user.getId(),
                                    TokenType.EMAIL_VERIFICATION
                            )
                            .size()
            );

            assertFalse(user.isEmailVerified());

            verify(emailService, times(1))
                    .send(any());

        } finally {
            cleanup(email);
        }
    }

    @Test
    void shouldRollbackWhenUnexpectedExceptionOccurs() {
        String email = createEmail();

        long userCountBefore = userRepository.count();
        long credentialCountBefore = credentialRepository.count();
        long tokenCountBefore = tokenRepository.count();

        assertThrows(
                IllegalStateException.class,
                () -> transactionTemplate()
                        .executeWithoutResult(status -> {
                            registrationService.register(
                                    createRequest(email)
                            );

                            throw new IllegalStateException(
                                    "simulated transaction failure"
                            );
                        })
        );

        assertFalse(userRepository.existsByEmail(email));

        assertEquals(
                userCountBefore,
                userRepository.count()
        );

        assertEquals(
                credentialCountBefore,
                credentialRepository.count()
        );

        assertEquals(
                tokenCountBefore,
                tokenRepository.count()
        );

        verifyNoInteractions(emailService);
    }

    private void cleanup(String email) {
        transactionTemplate().executeWithoutResult(status ->
                userRepository.findByEmail(email)
                        .ifPresent(userRepository::delete)
        );
    }
}
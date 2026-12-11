package com.bizos.core.identity.application.listener;

import com.bizos.core.identity.application.service.VerificationEmailService;
import com.bizos.core.identity.domain.event.UserRegisteredEvent;
import com.bizos.core.identity.infrastructure.token.EmailVerificationToken;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
public class RegistrationEventListener {

    private static final Logger log =
            LoggerFactory.getLogger(RegistrationEventListener.class);

    private final VerificationEmailService emailService;

    public RegistrationEventListener(
            VerificationEmailService emailService
    ) {
        this.emailService = emailService;
    }

    @TransactionalEventListener(
            phase = TransactionPhase.AFTER_COMMIT,
            fallbackExecution = false
    )
    public void handle(UserRegisteredEvent event) {

        EmailVerificationToken token =
                new EmailVerificationToken(
                        event.userPublicId(),
                        event.email(),
                        event.fullName(),
                        event.verificationToken(),
                        event.tokenExpiresAt()
                );

        try {
            emailService.send(token);

        } catch (RuntimeException exception) {
            log.warn(
                    "Verification email delivery failed for user {}, error type: {}",
                    event.userPublicId(),
                    exception.getClass().getSimpleName()
            );
        }
    }
}
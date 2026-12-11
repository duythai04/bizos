package com.bizos.core.identity.application.service;

import com.bizos.core.identity.domain.enums.UserStatus;
import com.bizos.core.identity.domain.model.User;
import com.bizos.core.identity.domain.repository.UserRepository;
import com.bizos.core.identity.infrastructure.token.EmailVerificationToken;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.mail.MailException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;
import java.util.Optional;

@Service
public class ResendVerificationService {

    private static final Logger log =
            LoggerFactory.getLogger(
                    ResendVerificationService.class
            );

    private final UserRepository userRepository;
    private final EmailVerificationService verificationService;
    private final VerificationEmailService verificationEmailService;
    private final IdentityRateLimitService rateLimitService;

    public ResendVerificationService(
            UserRepository userRepository,
            EmailVerificationService verificationService,
            VerificationEmailService verificationEmailService,
            IdentityRateLimitService rateLimitService
    ) {
        this.userRepository = userRepository;
        this.verificationService = verificationService;
        this.verificationEmailService = verificationEmailService;
        this.rateLimitService = rateLimitService;
    }

    @Transactional(propagation = Propagation.NOT_SUPPORTED)
    public void resend(String email) {
        String normalizedEmail = email.strip()
                .toLowerCase(Locale.ROOT);

        if (!rateLimitService.allowResendEmail(normalizedEmail)) {
            return;
        }

        Optional<User> optionalUser =
                userRepository.findByEmail(normalizedEmail);

        if (optionalUser.isEmpty()) {
            return;
        }

        User user = optionalUser.get();

        if (user.getStatus() != UserStatus.PENDING_VERIFICATION
                || user.isEmailVerified()) {
            return;
        }

        Optional<EmailVerificationToken> optionalToken =
                verificationService.issueToken(user.getId());

        if (optionalToken.isEmpty()) {
            return;
        }

        EmailVerificationToken token = optionalToken.get();

        try {
            verificationEmailService.send(token);

        } catch (MailException exception) {
            log.warn(
                    "Verification email delivery failed for user {}",
                    token.userPublicId()
            );
        }
    }
}
package com.bizos.core.identity.application.service;

import com.bizos.core.identity.domain.model.User;
import com.bizos.core.identity.domain.repository.UserRepository;
import com.bizos.core.identity.infrastructure.token.PasswordResetToken;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;
import java.util.Optional;

@Service
public class ForgotPasswordService {

    private static final Logger log =
            LoggerFactory.getLogger(ForgotPasswordService.class);

    private final UserRepository userRepository;
    private final PasswordResetTokenService tokenService;
    private final PasswordResetEmailService emailService;
    private final IdentityRateLimitService rateLimitService;

    public ForgotPasswordService(
            UserRepository userRepository,
            PasswordResetTokenService tokenService,
            PasswordResetEmailService emailService,
            IdentityRateLimitService rateLimitService
    ) {
        this.userRepository = userRepository;
        this.tokenService = tokenService;
        this.emailService = emailService;
        this.rateLimitService = rateLimitService;
    }

    @Transactional(propagation = Propagation.NOT_SUPPORTED)
    public void forgotPassword(String email) {

        String normalizedEmail = email.strip()
                .toLowerCase(Locale.ROOT);

        if (!rateLimitService.allowForgotPasswordEmail(
                normalizedEmail
        )) {
            return;
        }

        Optional<User> optionalUser =
                userRepository.findByEmail(normalizedEmail);

        if (optionalUser.isEmpty()) {
            return;
        }

        User user = optionalUser.get();

        if (!user.canLogin()) {
            return;
        }

        Optional<PasswordResetToken> optionalToken =
                tokenService.issueToken(user.getId());

        if (optionalToken.isEmpty()) {
            return;
        }

        PasswordResetToken token = optionalToken.get();

        try {
            emailService.send(token);

        } catch (RuntimeException exception) {
            log.warn(
                    "Password reset email delivery failed for user {}, type={}",
                    token.userPublicId(),
                    exception.getClass().getSimpleName()
            );
        }
    }
}
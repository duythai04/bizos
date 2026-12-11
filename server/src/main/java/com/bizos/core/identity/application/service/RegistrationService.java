package com.bizos.core.identity.application.service;

import com.bizos.core.identity.api.dto.request.RegisterRequest;
import com.bizos.core.identity.api.dto.response.RegisterResponse;
import com.bizos.core.identity.domain.event.UserRegisteredEvent;
import com.bizos.core.identity.domain.exception.IdentityErrorCode;
import com.bizos.core.identity.domain.exception.RegistrationException;
import com.bizos.core.identity.domain.model.User;
import com.bizos.core.identity.domain.model.UserCredential;
import com.bizos.core.identity.domain.repository.UserCredentialRepository;
import com.bizos.core.identity.domain.repository.UserRepository;
import com.bizos.core.identity.infrastructure.token.EmailVerificationToken;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Locale;

@Service
public class RegistrationService {

    private final UserRepository userRepository;
    private final UserCredentialRepository credentialRepository;
    private final PasswordEncoder passwordEncoder;
    private final PasswordPolicy passwordPolicy;
    private final EmailVerificationService verificationService;
    private final ApplicationEventPublisher eventPublisher;

    public RegistrationService(
            UserRepository userRepository,
            UserCredentialRepository credentialRepository,
            PasswordEncoder passwordEncoder,
            PasswordPolicy passwordPolicy,
            EmailVerificationService verificationService,
            ApplicationEventPublisher eventPublisher
    ) {
        this.userRepository = userRepository;
        this.credentialRepository = credentialRepository;
        this.passwordEncoder = passwordEncoder;
        this.passwordPolicy = passwordPolicy;
        this.verificationService = verificationService;
        this.eventPublisher = eventPublisher;
    }

    @Transactional
    public RegisterResponse register(RegisterRequest request) {

        String email = request.email()
                .strip()
                .toLowerCase(Locale.ROOT);

        String fullName = request.fullName().strip();

        if (fullName.codePointCount(0, fullName.length()) < 2) {
            throw new RegistrationException(
                    IdentityErrorCode.INVALID_CREDENTIALS,
                    "Invalid full name"
            );
        }

        passwordPolicy.validate(
                request.password(),
                request.confirmPassword()
        );

        if (userRepository.existsByEmail(email)) {
            throw new RegistrationException(
                    IdentityErrorCode.EMAIL_ALREADY_EXISTS,
                    "Email already exists"
            );
        }

        String passwordHash =
                passwordEncoder.encode(request.password());

        User user = User.register(email, fullName);

        userRepository.saveAndFlush(user);

        UserCredential credential =
                UserCredential.create(user, passwordHash);

        credentialRepository.save(credential);

        EmailVerificationToken token =
                verificationService.issueToken(user.getId())
                        .orElseThrow(() ->
                                new IllegalStateException(
                                        "Unable to issue verification token"
                                )
                        );

        eventPublisher.publishEvent(
                new UserRegisteredEvent(
                        token.userPublicId(),
                        token.email(),
                        token.fullName(),
                        token.rawToken(),
                        token.expiresAt(),
                        Instant.now()
                )
        );

        return new RegisterResponse(
                user.getPublicId(),
                user.getFullName(),
                user.getEmail(),
                user.getStatus().name(),
                user.isEmailVerified(),
                user.getCreatedAt()
        );
    }
}
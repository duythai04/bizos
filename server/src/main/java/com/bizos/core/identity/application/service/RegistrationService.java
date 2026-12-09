package com.bizos.core.identity.application.service;

import com.bizos.core.identity.api.dto.request.RegisterRequest;
import com.bizos.core.identity.api.dto.response.RegisterResponse;
import com.bizos.core.identity.domain.exception.IdentityErrorCode;
import com.bizos.core.identity.domain.exception.RegistrationException;
import com.bizos.core.identity.domain.model.User;
import com.bizos.core.identity.domain.model.UserCredential;
import com.bizos.core.identity.domain.repository.UserRepository;
import com.bizos.core.identity.domain.repository.UserCredentialRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

@Service
public class RegistrationService {

    private final UserRepository userRepository;
    private final UserCredentialRepository credentialRepository;
    private final PasswordEncoder passwordEncoder;
    private final PasswordPolicy passwordPolicy;

    public RegistrationService(
            UserRepository userRepository,
            UserCredentialRepository credentialRepository,
            PasswordEncoder passwordEncoder,
            PasswordPolicy passwordPolicy
    ) {
        this.userRepository = userRepository;
        this.credentialRepository = credentialRepository;
        this.passwordEncoder = passwordEncoder;
        this.passwordPolicy = passwordPolicy;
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
                    "Full name must contain at least 2 characters"
            );
        }

        passwordPolicy.validate(
                request.password(),
                request.confirmPassword()
        );

        if (userRepository.existsByEmail(email)) {
            throw new RegistrationException(
                    IdentityErrorCode.EMAIL_ALREADY_EXISTS,
                    "Email is already registered"
            );
        }

        String passwordHash = passwordEncoder.encode(
                request.password()
        );

        User user = User.register(email, fullName);

        userRepository.saveAndFlush(user);

        UserCredential credential = UserCredential.create(
                user,
                passwordHash
        );

        credentialRepository.save(credential);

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
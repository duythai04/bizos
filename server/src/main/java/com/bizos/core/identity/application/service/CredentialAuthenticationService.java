package com.bizos.core.identity.application.service;

import com.bizos.core.identity.application.model.AuthenticatedCredential;
import com.bizos.core.identity.domain.exception.LoginException;
import com.bizos.core.identity.domain.model.User;
import com.bizos.core.identity.domain.model.UserCredential;
import com.bizos.core.identity.domain.repository.UserCredentialRepository;
import com.bizos.core.identity.domain.repository.UserRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.Optional;
import java.util.UUID;

@Service
public class CredentialAuthenticationService {

    private final UserRepository userRepository;
    private final UserCredentialRepository credentialRepository;
    private final PasswordEncoder passwordEncoder;
    private final String dummyPasswordHash;

    public CredentialAuthenticationService(
            UserRepository userRepository,
            UserCredentialRepository credentialRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.credentialRepository = credentialRepository;
        this.passwordEncoder = passwordEncoder;

        this.dummyPasswordHash = passwordEncoder.encode(
                UUID.randomUUID().toString()
        );
    }

    @Transactional(readOnly = true)
    public AuthenticatedCredential authenticate(
            String email,
            String rawPassword
    ) {
        validateInput(email, rawPassword);

        String normalizedEmail = email
                .strip()
                .toLowerCase(Locale.ROOT);

        Optional<User> userOptional =
                userRepository.findByEmail(normalizedEmail);

        if (userOptional.isEmpty()) {
            performDummyVerification(rawPassword);

            throw LoginException.invalidCredentials();
        }

        User user = userOptional.get();

        Optional<UserCredential> credentialOptional =
                credentialRepository.findById(user.getId());

        if (credentialOptional.isEmpty()) {
            performDummyVerification(rawPassword);

            throw LoginException.invalidCredentials();
        }

        UserCredential credential = credentialOptional.get();

        boolean passwordMatches = passwordEncoder.matches(
                rawPassword,
                credential.getPasswordHash()
        );

        if (!passwordMatches) {
            throw LoginException.invalidCredentials();
        }

        return new AuthenticatedCredential(
                user.getId(),
                user.getPublicId(),
                credential.getPasswordHash(),
                credential.getPasswordChangedAt()
        );
    }

    private void performDummyVerification(String rawPassword) {
        passwordEncoder.matches(
                rawPassword,
                dummyPasswordHash
        );
    }

    private void validateInput(
            String email,
            String rawPassword
    ) {
        if (email == null || email.isBlank()) {
            throw LoginException.invalidCredentials();
        }

        if (rawPassword == null || rawPassword.isBlank()) {
            throw LoginException.invalidCredentials();
        }

        if (email.strip().length() > 254) {
            throw LoginException.invalidCredentials();
        }

        if (rawPassword.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw LoginException.invalidCredentials();
        }
    }
}
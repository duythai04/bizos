package com.bizos.core.identity.application.service;

import com.bizos.core.identity.application.model.AuthenticatedCredential;
import com.bizos.core.identity.domain.exception.LoginException;
import com.bizos.core.identity.domain.model.User;
import com.bizos.core.identity.domain.model.UserCredential;
import com.bizos.core.identity.domain.repository.UserCredentialRepository;
import com.bizos.core.identity.domain.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.Objects;

@Service
public class AuthenticatedCredentialValidator {

    private final UserRepository userRepository;
    private final UserCredentialRepository credentialRepository;
    private final AccountStatusValidator accountStatusValidator;

    public AuthenticatedCredentialValidator(
            UserRepository userRepository,
            UserCredentialRepository credentialRepository,
            AccountStatusValidator accountStatusValidator
    ) {
        this.userRepository = userRepository;
        this.credentialRepository = credentialRepository;
        this.accountStatusValidator = accountStatusValidator;
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public User validateAndLock(
            AuthenticatedCredential authenticatedCredential
    ) {
        if (authenticatedCredential == null) {
            throw LoginException.invalidCredentials();
        }

        User user = userRepository.findByIdForUpdate(
                authenticatedCredential.userId()
        ).orElseThrow(
                LoginException::invalidCredentials
        );

        if (!Objects.equals(
                user.getPublicId(),
                authenticatedCredential.userPublicId()
        )) {
            throw LoginException.invalidCredentials();
        }

        UserCredential currentCredential =
                credentialRepository.findByUserIdForUpdate(
                        user.getId()
                ).orElseThrow(
                        LoginException::invalidCredentials
                );

        validateCredentialSnapshot(
                authenticatedCredential,
                currentCredential
        );

        accountStatusValidator.validate(user);

        return user;
    }

    private void validateCredentialSnapshot(
            AuthenticatedCredential snapshot,
            UserCredential currentCredential
    ) {
        boolean samePasswordHash = Objects.equals(
                snapshot.passwordHash(),
                currentCredential.getPasswordHash()
        );

        boolean samePasswordChangedAt = Objects.equals(
                snapshot.passwordChangedAt(),
                currentCredential.getPasswordChangedAt()
        );

        if (!samePasswordHash || !samePasswordChangedAt) {
            throw LoginException.invalidCredentials();
        }
    }
}
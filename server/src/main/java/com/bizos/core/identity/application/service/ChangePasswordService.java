package com.bizos.core.identity.application.service;

import com.bizos.core.identity.api.dto.request.ChangePasswordRequest;

import com.bizos.core.identity.api.dto.response.ChangePasswordResponse;

import com.bizos.core.identity.domain.exception.ChangePasswordException;

import org.springframework.security.crypto.password.PasswordEncoder;

import org.springframework.stereotype.Service;

import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ChangePasswordService {

    private final ChangePasswordRequestValidator requestValidator;

    private final ChangePasswordRateLimitService rateLimitService;

    private final ChangePasswordCredentialService credentialService;

    private final PasswordEncoder passwordEncoder;

    private final ChangePasswordTransactionService transactionService;

    public ChangePasswordService(
            ChangePasswordRequestValidator requestValidator,

            ChangePasswordRateLimitService rateLimitService,

            ChangePasswordCredentialService credentialService,

            PasswordEncoder passwordEncoder,

            ChangePasswordTransactionService transactionService
    ) {
        this.requestValidator = requestValidator;

        this.rateLimitService = rateLimitService;

        this.credentialService = credentialService;

        this.passwordEncoder = passwordEncoder;

        this.transactionService = transactionService;
    }

    @Transactional(propagation = Propagation.NEVER)
    public ChangePasswordResponse changePassword(
            String userPublicId,

            String sessionPublicId,

            ChangePasswordRequest request,

            String ipAddress
    ) {

        requestValidator.validate(request);

        rateLimitService.check(
                userPublicId,

                ipAddress
        );

        var snapshot = credentialService.loadCredential(
                userPublicId,

                sessionPublicId
        );

        boolean currentPasswordMatches =
                passwordEncoder.matches(
                        request.currentPassword(),

                        snapshot.passwordHash()
                );

        if (!currentPasswordMatches) {

            throw ChangePasswordException
                    .invalidCurrentPassword();
        }

        if (request.currentPassword()
                .equals(request.newPassword())
                || passwordEncoder.matches(
                        request.newPassword(),

                        snapshot.passwordHash()
                )) {

            throw ChangePasswordException
                    .passwordUnchanged();
        }

        String newPasswordHash = passwordEncoder.encode(
                request.newPassword()
        );

        return transactionService.changePassword(
                snapshot,

                newPasswordHash
        );
    }
}
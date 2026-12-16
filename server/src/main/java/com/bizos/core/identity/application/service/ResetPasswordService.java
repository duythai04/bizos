package com.bizos.core.identity.application.service;

import com.bizos.core.identity.api.dto.request.ResetPasswordRequest;
import com.bizos.core.identity.api.dto.response.ResetPasswordResponse;
import com.bizos.core.identity.domain.enums.TokenType;
import com.bizos.core.identity.domain.exception.PasswordResetException;
import com.bizos.core.identity.domain.exception.RegistrationException;
import com.bizos.core.identity.domain.repository.UserActionTokenRepository;
import com.bizos.core.identity.infrastructure.token.TokenHasher;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.regex.Pattern;

@Service
public class ResetPasswordService {

    private static final Pattern TOKEN_PATTERN =
            Pattern.compile("[A-Za-z0-9_-]{43}");

    private final PasswordPolicy passwordPolicy;
    private final PasswordEncoder passwordEncoder;
    private final TokenHasher tokenHasher;
    private final UserActionTokenRepository tokenRepository;
    private final ResetPasswordTransactionService transactionService;

    public ResetPasswordService(
            PasswordPolicy passwordPolicy,
            PasswordEncoder passwordEncoder,
            TokenHasher tokenHasher,
            UserActionTokenRepository tokenRepository,
            ResetPasswordTransactionService transactionService
    ) {
        this.passwordPolicy = passwordPolicy;
        this.passwordEncoder = passwordEncoder;
        this.tokenHasher = tokenHasher;
        this.tokenRepository = tokenRepository;
        this.transactionService = transactionService;
    }

    @Transactional(propagation = Propagation.NEVER)
    public ResetPasswordResponse resetPassword(
            ResetPasswordRequest request
    ) {

        if (request.token() == null
                || !TOKEN_PATTERN.matcher(
                        request.token()
                ).matches()) {

            throw PasswordResetException.invalidToken();
        }

        validatePassword(request);

        String tokenHash = tokenHasher.hash(
                request.token()
        );

        boolean valid = tokenRepository
                .findByTokenHashAndTokenType(
                        tokenHash,
                        TokenType.PASSWORD_RESET
                )
                .map(token -> token.isValid())
                .orElse(false);

        if (!valid) {
            throw PasswordResetException.invalidToken();
        }

        String passwordHash = passwordEncoder.encode(
                request.password()
        );

        transactionService.resetPassword(
                tokenHash,
                passwordHash
        );

        return ResetPasswordResponse.success();
    }

    private void validatePassword(
            ResetPasswordRequest request
    ) {

        try {
            passwordPolicy.validate(
                    request.password(),
                    request.confirmPassword()
            );

        } catch (RegistrationException exception) {

            throw new PasswordResetException(
                    exception.getErrorCode(),
                    exception.getMessage()
            );
        }
    }
}
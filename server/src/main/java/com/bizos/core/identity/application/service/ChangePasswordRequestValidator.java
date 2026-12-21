package com.bizos.core.identity.application.service;

import com.bizos.core.identity.api.dto.request.ChangePasswordRequest;

import com.bizos.core.identity.domain.exception.ChangePasswordException;
import com.bizos.core.identity.domain.exception.IdentityErrorCode;
import com.bizos.core.identity.domain.exception.RegistrationException;

import jakarta.validation.ConstraintViolationException;
import jakarta.validation.Validator;

import org.springframework.stereotype.Component;

@Component
public class ChangePasswordRequestValidator {

    private final Validator validator;

    private final PasswordPolicy passwordPolicy;

    public ChangePasswordRequestValidator(
            Validator validator,

            PasswordPolicy passwordPolicy
    ) {
        this.validator = validator;

        this.passwordPolicy = passwordPolicy;
    }

    public void validate(ChangePasswordRequest request) {

        if (request == null) {
            throw new ChangePasswordException(
                    IdentityErrorCode.INVALID_PASSWORD,

                    "Change password request is required"
            );
        }

        validateRequestFields(request);

        validatePasswordPolicy(request);
    }

    private void validateRequestFields(
            ChangePasswordRequest request
    ) {

        var violations = validator.validate(request);

        if (!violations.isEmpty()) {

            throw new ConstraintViolationException(
                    violations
            );
        }
    }

    private void validatePasswordPolicy(
            ChangePasswordRequest request
    ) {

        try {

            passwordPolicy.validate(
                    request.newPassword(),

                    request.confirmPassword()
            );

        } catch (RegistrationException exception) {

            throw new ChangePasswordException(
                    exception.getErrorCode(),

                    exception.getMessage()
            );
        }
    }
}
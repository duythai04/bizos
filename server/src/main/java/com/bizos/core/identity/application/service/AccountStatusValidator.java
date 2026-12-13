package com.bizos.core.identity.application.service;

import com.bizos.core.identity.domain.enums.UserStatus;
import com.bizos.core.identity.domain.exception.LoginException;
import com.bizos.core.identity.domain.model.User;

import org.springframework.stereotype.Component;

@Component
public class AccountStatusValidator {

    public void validate(User user) {
        if (user == null) {
            throw LoginException.invalidCredentials();
        }

        UserStatus status = user.getStatus();

        if (status == null) {
            throw LoginException.invalidCredentials();
        }

        switch (status) {
            case PENDING_VERIFICATION ->
                    throw LoginException.emailNotVerified();

            case SUSPENDED ->
                    throw LoginException.accountSuspended();

            case DISABLED ->
                    throw LoginException.accountDisabled();

            case ACTIVE -> validateActiveAccount(user);

            default ->
                    throw LoginException.invalidCredentials();
        }
    }

    private void validateActiveAccount(User user) {
        if (!user.isEmailVerified()) {
            throw LoginException.emailNotVerified();
        }

        if (!user.canLogin()) {
            throw LoginException.invalidCredentials();
        }
    }
}
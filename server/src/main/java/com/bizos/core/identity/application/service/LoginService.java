package com.bizos.core.identity.application.service;

import com.bizos.core.identity.api.dto.request.LoginRequest;
import com.bizos.core.identity.application.model.AuthenticatedCredential;
import com.bizos.core.identity.application.model.LoginResult;
import com.bizos.core.identity.application.model.SessionClientContext;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.Objects;

@Service
public class LoginService {

    private final CredentialAuthenticationService credentialAuthenticationService;
    private final LoginTransactionService loginTransactionService;
    private final IdentityRateLimitService rateLimitService;

    public LoginService(
            CredentialAuthenticationService credentialAuthenticationService,
            LoginTransactionService loginTransactionService,
            IdentityRateLimitService rateLimitService
    ) {
        this.credentialAuthenticationService =
                credentialAuthenticationService;

        this.loginTransactionService =
                loginTransactionService;

        this.rateLimitService = rateLimitService;
    }

    @Transactional(propagation = Propagation.NEVER)
    public LoginResult login(
            LoginRequest request,
            SessionClientContext clientContext
    ) {
        Objects.requireNonNull(request);
        Objects.requireNonNull(clientContext);

        rateLimitService.checkLoginIdentity(
                clientContext.ipAddress(),
                request.email()
        );

        AuthenticatedCredential credential =
                credentialAuthenticationService.authenticate(
                        request.email(),
                        request.password()
                );

        return loginTransactionService.completeLogin(
                credential,
                clientContext
        );
    }
}
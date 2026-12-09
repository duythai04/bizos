package com.bizos.core.identity.infrastructure.security;

import org.springframework.security.authentication.AuthenticationCredentialsNotFoundException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Component;

@Component
public class CurrentUser {

    public String getPublicId() {
        return getAuthentication()
                .getToken()
                .getSubject();
    }

    public String getSessionPublicId() {
        return getAuthentication()
                .getToken()
                .getClaimAsString("sid");
    }

    public boolean isAuthenticated() {
        return SecurityContextHolder
                .getContext()
                .getAuthentication()
                instanceof JwtAuthenticationToken authentication
                && authentication.isAuthenticated();
    }

    private JwtAuthenticationToken getAuthentication() {

        var authentication = SecurityContextHolder
                .getContext()
                .getAuthentication();

        if (!(authentication
                instanceof JwtAuthenticationToken jwt)
                || !jwt.isAuthenticated()) {

            throw new AuthenticationCredentialsNotFoundException(
                    "Authentication is required"
            );
        }

        return jwt;
    }
}
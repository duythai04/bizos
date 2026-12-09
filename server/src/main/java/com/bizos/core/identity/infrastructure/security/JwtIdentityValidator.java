package com.bizos.core.identity.infrastructure.security;

import com.bizos.core.identity.domain.repository.UserRepository;
import com.bizos.core.identity.domain.repository.UserSessionRepository;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.OAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2TokenValidatorResult;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Component
public class JwtIdentityValidator
        implements OAuth2TokenValidator<Jwt> {

    private final UserRepository userRepository;
    private final UserSessionRepository sessionRepository;

    public JwtIdentityValidator(
            UserRepository userRepository,
            UserSessionRepository sessionRepository
    ) {
        this.userRepository = userRepository;
        this.sessionRepository = sessionRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public OAuth2TokenValidatorResult validate(Jwt jwt) {

        String userPublicId = jwt.getSubject();
        String sessionPublicId = jwt.getClaimAsString("sid");

        if (!isUuid(userPublicId)
                || !isUuid(sessionPublicId)) {
            return invalidToken();
        }

        var user = userRepository.findByPublicId(
                userPublicId
        );

        if (user.isEmpty() || !user.get().canLogin()) {
            return invalidToken();
        }

        var session =
                sessionRepository.findByPublicIdAndUserId(
                        sessionPublicId,
                        user.get().getId()
                );

        if (session.isEmpty()
                || !session.get().isActive()) {
            return invalidToken();
        }

        return OAuth2TokenValidatorResult.success();
    }

    private boolean isUuid(String value) {
        if (value == null) {
            return false;
        }

        try {
            return UUID.fromString(value)
                    .toString()
                    .equals(value);
        } catch (IllegalArgumentException exception) {
            return false;
        }
    }

    private OAuth2TokenValidatorResult invalidToken() {
        return OAuth2TokenValidatorResult.failure(
                new OAuth2Error(
                        "invalid_token",
                        "Invalid account or session",
                        null
                )
        );
    }
}
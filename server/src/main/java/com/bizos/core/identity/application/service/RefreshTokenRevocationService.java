package com.bizos.core.identity.application.service;

import com.bizos.core.identity.domain.model.RefreshToken;
import com.bizos.core.identity.domain.repository.RefreshTokenRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@Service
public class RefreshTokenRevocationService {

    private final RefreshTokenRepository tokenRepository;

    public RefreshTokenRevocationService(
            RefreshTokenRepository tokenRepository
    ) {
        this.tokenRepository = tokenRepository;
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public int revokeAllForLockedSession(Long sessionId) {

        var tokens = tokenRepository
                .findUnrevokedTokensForUpdate(sessionId);

        tokens.forEach(RefreshToken::revoke);

        return tokens.size();
    }
}
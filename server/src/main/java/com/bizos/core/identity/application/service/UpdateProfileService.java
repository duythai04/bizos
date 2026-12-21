package com.bizos.core.identity.application.service;

import com.bizos.core.identity.api.dto.request.UpdateProfileRequest;
import com.bizos.core.identity.api.dto.response.CurrentUserResponse;

import com.bizos.core.identity.domain.exception.SessionException;

import com.bizos.core.identity.domain.model.User;
import com.bizos.core.identity.domain.model.UserSession;

import com.bizos.core.identity.domain.repository.UserRepository;
import com.bizos.core.identity.domain.repository.UserSessionRepository;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.validation.annotation.Validated;

@Service
@Validated
public class UpdateProfileService {

    private final UserRepository userRepository;

    private final UserSessionRepository sessionRepository;

    public UpdateProfileService(
            UserRepository userRepository,
            UserSessionRepository sessionRepository
    ) {
        this.userRepository = userRepository;

        this.sessionRepository = sessionRepository;
    }

    @Transactional
    public CurrentUserResponse updateProfile(
            String userPublicId,
            String sessionPublicId,
            @NotNull @Valid UpdateProfileRequest request
    ) {

        User user = userRepository
                .findByPublicIdForUpdate(userPublicId)
                .orElseThrow(SessionException::userNotFound);

        if (!user.canLogin()) {
            throw SessionException.invalidSession();
        }

        UserSession session = sessionRepository
                .findOwnedSessionForUpdate(
                        sessionPublicId,
                        user.getId()
                )
                .orElseThrow(SessionException::invalidSession);

        if (!session.isActive()) {
            throw SessionException.invalidSession();
        }

        user.updateProfile(
                request.fullName(),
                request.phoneNumber(),
                user.getAvatarUrl()
        );

        return CurrentUserResponse.from(user);
    }
}
package com.bizos.core.identity.application.service;

import com.bizos.core.identity.api.dto.response.CurrentUserResponse;
import com.bizos.core.identity.domain.exception.SessionException;
import com.bizos.core.identity.domain.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CurrentUserService {

    private final UserRepository userRepository;

    public CurrentUserService(
            UserRepository userRepository
    ) {
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public CurrentUserResponse getCurrentUser(
            String userPublicId
    ) {
        var user = userRepository
                .findByPublicId(userPublicId)
                .orElseThrow(SessionException::userNotFound);

        if (!user.canLogin()) {
            throw SessionException.invalidSession();
        }

        return CurrentUserResponse.from(user);
    }
}
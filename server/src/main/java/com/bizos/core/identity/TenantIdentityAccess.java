package com.bizos.core.identity;

import com.bizos.core.identity.domain.exception.SessionException;
import com.bizos.core.identity.domain.model.User;
import com.bizos.core.identity.domain.repository.UserRepository;
import com.bizos.core.identity.infrastructure.security.CurrentUser;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
public class TenantIdentityAccess {

    private final CurrentUser currentUser;

    private final UserRepository userRepository;

    public TenantIdentityAccess(
            CurrentUser currentUser,
            UserRepository userRepository
    ) {
        this.currentUser = currentUser;

        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public Long requireActiveUserId() {

        String publicId = currentUser.getPublicId();

        return requireActiveUser(
                userRepository.findByPublicId(publicId)
        );
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public Long requireActiveUserIdForUpdate() {

        String publicId = currentUser.getPublicId();

        return requireActiveUser(
                userRepository.findByPublicIdForUpdate(publicId)
        );
    }

    private Long requireActiveUser(Optional<User> optionalUser) {

        User user = optionalUser
                .orElseThrow(SessionException::userNotFound);

        if (!user.canLogin()) {

            throw SessionException.invalidSession();
        }

        return user.getId();
    }
}
package com.bizos.core.identity;

import com.bizos.core.identity.domain.exception.SessionException;
import com.bizos.core.identity.domain.model.User;
import com.bizos.core.identity.domain.repository.UserRepository;
import com.bizos.core.identity.infrastructure.security.CurrentUser;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collection;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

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

        return requireActiveUser(
                userRepository.findByPublicId(
                        currentUser.getPublicId()
                )
        );
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public Long requireActiveUserIdForUpdate() {

        return requireActiveUser(
                userRepository.findByPublicIdForUpdate(
                        currentUser.getPublicId()
                )
        );
    }

    @Transactional(readOnly = true)
    public Optional<Long> findActiveUserIdByEmail(
            String email
    ) {

        return userRepository
                .findByEmail(User.normalizeEmail(email))
                .filter(User::canLogin)
                .map(User::getId);
    }

    @Transactional(readOnly = true)
    public Map<Long, MemberAccount> getMemberAccounts(
            Collection<Long> userIds
    ) {

        return userRepository.findAllById(userIds)
                .stream()
                .collect(
                        Collectors.toMap(
                                User::getId,

                                user -> new MemberAccount(
                                        user.getPublicId(),
                                        user.getFullName(),
                                        user.getEmail()
                                )
                        )
                );
    }

    private Long requireActiveUser(
            Optional<User> optionalUser
    ) {

        User user = optionalUser
                .orElseThrow(SessionException::userNotFound);

        if (!user.canLogin()) {

            throw SessionException.invalidSession();
        }

        return user.getId();
    }

    public record MemberAccount(

            String publicId,

            String fullName,

            String email

    ) {
    }
}
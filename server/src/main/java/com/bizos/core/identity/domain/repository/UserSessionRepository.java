package com.bizos.core.identity.domain.repository;

import com.bizos.core.identity.domain.enums.SessionStatus;
import com.bizos.core.identity.domain.model.UserSession;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface UserSessionRepository
        extends JpaRepository<UserSession, Long> {

    Optional<UserSession> findByPublicId(String publicId);

    Optional<UserSession> findByPublicIdAndUserId(
            String publicId,
            Long userId
    );

    List<UserSession> findAllByUserIdOrderByCreatedAtDesc(
            Long userId
    );

    List<UserSession> findAllByUserIdAndStatusAndExpiresAtAfter(
            Long userId,
            SessionStatus status,
            Instant now
    );

    long countByUserIdAndStatusAndExpiresAtAfter(
            Long userId,
            SessionStatus status,
            Instant now
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select s from UserSession s where s.id = :id")
    Optional<UserSession> findByIdForUpdate(
            @Param("id") Long id
    );
}
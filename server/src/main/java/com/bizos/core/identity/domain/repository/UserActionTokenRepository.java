package com.bizos.core.identity.domain.repository;

import com.bizos.core.identity.domain.enums.TokenType;
import com.bizos.core.identity.domain.model.UserActionToken;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface UserActionTokenRepository
        extends JpaRepository<UserActionToken, Long> {

    Optional<UserActionToken> findByTokenHashAndTokenType(
            String tokenHash,
            TokenType tokenType
    );

    List<UserActionToken>
    findAllByUserIdAndTokenTypeAndUsedAtIsNullAndRevokedAtIsNull(
            Long userId,
            TokenType tokenType
    );

    @Query("""
            select t.user.id
            from UserActionToken t
            where t.tokenHash = :tokenHash
              and t.tokenType = :tokenType
            """)
    Optional<Long> findUserIdByTokenHashAndTokenType(
            @Param("tokenHash") String tokenHash,
            @Param("tokenType") TokenType tokenType
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            select t
            from UserActionToken t
            where t.tokenHash = :tokenHash
              and t.tokenType = :tokenType
            """)
    Optional<UserActionToken> findForUpdate(
            @Param("tokenHash") String tokenHash,
            @Param("tokenType") TokenType tokenType
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            select t
            from UserActionToken t
            where t.user.id = :userId
              and t.tokenType = :tokenType
              and t.usedAt is null
              and t.revokedAt is null
            order by t.id
            """)
    List<UserActionToken> findUnusedTokensForUpdate(
            @Param("userId") Long userId,
            @Param("tokenType") TokenType tokenType
    );
}
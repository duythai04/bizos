package com.bizos.core.identity.domain.repository;

import com.bizos.core.identity.domain.model.RefreshToken;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface RefreshTokenRepository
        extends JpaRepository<RefreshToken, Long> {
        boolean existsBySessionId(Long sessionId);

    Optional<RefreshToken> findByTokenHash(String tokenHash);

    Optional<RefreshToken> findByParentTokenId(Long parentTokenId);

    List<RefreshToken> findAllBySessionId(Long sessionId);

    List<RefreshToken> findAllBySessionIdAndRevokedAtIsNull(
            Long sessionId
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            select t
            from RefreshToken t
            where t.tokenHash = :tokenHash
            """)
    Optional<RefreshToken> findByTokenHashForUpdate(
            @Param("tokenHash") String tokenHash
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
        @Query("""
                select t
                from RefreshToken t
                where t.session.id = :sessionId
                and t.revokedAt is null
                order by t.id
                """)
        List<RefreshToken> findUnrevokedTokensForUpdate(
                @Param("sessionId") Long sessionId
        );


    @Query("""
        select t.session.id
        from RefreshToken t
        where t.tokenHash = :tokenHash
        """)
    Optional<Long> findSessionIdByTokenHash(
            @Param("tokenHash") String tokenHash
    );

    @Query("""
            select t.session.user.id
            from RefreshToken t
            where t.tokenHash = :tokenHash
            """)
    Optional<Long> findUserIdByTokenHash(
            @Param("tokenHash") String tokenHash
    );
}
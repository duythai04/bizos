package com.bizos.core.identity.application.service;

import com.bizos.core.identity.api.dto.request.UpdateProfileRequest;

import com.bizos.core.identity.domain.exception.IdentityErrorCode;
import com.bizos.core.identity.domain.enums.UserStatus;

import com.bizos.core.identity.domain.exception.SessionException;

import com.bizos.core.identity.domain.model.User;
import com.bizos.core.identity.domain.model.UserSession;

import com.bizos.core.identity.domain.repository.UserRepository;
import com.bizos.core.identity.domain.repository.UserSessionRepository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import org.springframework.test.util.ReflectionTestUtils;

import java.time.Instant;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UpdateProfileServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private UserSessionRepository sessionRepository;

    private UpdateProfileService service;

    private User user;

    private UserSession session;

    @BeforeEach
    void setUp() {
        service = new UpdateProfileService(
                userRepository,
                sessionRepository
        );

        user = User.register(
                "login.test@bizos.local",
                "BizOS Test Owner"
        );

        user.verifyEmail();

        user.recordLogin();

        ReflectionTestUtils.setField(
                user,
                "id",
                1L
        );

        ReflectionTestUtils.setField(
                user,
                "createdAt",
                Instant.parse("2026-12-01T08:00:00Z")
        );

        user.updateProfile(
                "BizOS Test Owner",
                "0900000000",
                "https://example.com/avatar.png"
        );

        session = UserSession.create(
                user,
                "127.0.0.1",
                "Test Browser",
                Instant.now().plusSeconds(3600)
        );
    }

    private void givenUser() {
        when(userRepository.findByPublicIdForUpdate(
                user.getPublicId()
        )).thenReturn(Optional.of(user));
    }

    private void givenSession() {
        givenUser();

        when(sessionRepository.findOwnedSessionForUpdate(
                session.getPublicId(),
                user.getId()
        )).thenReturn(Optional.of(session));
    }

    private UpdateProfileRequest request() {
        return new UpdateProfileRequest(
                "Lường Duy Thái",
                "0912345678"
        );
    }

    @Test
    void shouldUpdateProfile() {
        givenSession();

        var response = service.updateProfile(
                user.getPublicId(),
                session.getPublicId(),
                request()
        );

        assertEquals(
                "Lường Duy Thái",
                response.fullName()
        );

        assertEquals(
                "0912345678",
                response.phoneNumber()
        );

        assertEquals(
                "Lường Duy Thái",
                user.getFullName()
        );
    }

    @Test
    void shouldRemovePhoneNumber() {
        givenSession();

        service.updateProfile(
                user.getPublicId(),
                session.getPublicId(),
                new UpdateProfileRequest(
                        "BizOS Test Owner",
                        null
                )
        );

        assertNull(user.getPhoneNumber());
    }

    @Test
    void shouldPreserveAvatar() {
        givenSession();

        String originalAvatar = user.getAvatarUrl();

        service.updateProfile(
                user.getPublicId(),
                session.getPublicId(),
                request()
        );

        assertEquals(
                originalAvatar,
                user.getAvatarUrl()
        );
    }

    @Test
    void shouldPreserveEmailAndAccountStatus() {
        givenSession();

        String originalEmail = user.getEmail();

        service.updateProfile(
                user.getPublicId(),
                session.getPublicId(),
                request()
        );

        assertEquals(originalEmail, user.getEmail());

        assertEquals(UserStatus.ACTIVE, user.getStatus());

        assertTrue(user.isEmailVerified());
    }

    @Test
    void shouldPreserveUserAndSessionIdentity() {
        givenSession();

        String userId = user.getPublicId();

        String sessionId = session.getPublicId();

        var response = service.updateProfile(
                userId,
                sessionId,
                request()
        );

        assertEquals(userId, response.publicId());

        assertEquals(sessionId, session.getPublicId());

        assertTrue(session.isActive());
    }

    @Test
    void shouldPreserveAccountDates() {
        givenSession();

        Instant createdAt = user.getCreatedAt();

        Instant lastLoginAt = user.getLastLoginAt();

        var response = service.updateProfile(
                user.getPublicId(),
                session.getPublicId(),
                request()
        );

        assertEquals(createdAt, response.createdAt());

        assertEquals(lastLoginAt, response.lastLoginAt());
    }

    @Test
    void shouldLockUserBeforeSession() {
        givenSession();

        service.updateProfile(
                user.getPublicId(),
                session.getPublicId(),
                request()
        );

        var order = inOrder(
                userRepository,
                sessionRepository
        );

        order.verify(userRepository)
                .findByPublicIdForUpdate(
                        user.getPublicId()
                );

        order.verify(sessionRepository)
                .findOwnedSessionForUpdate(
                        session.getPublicId(),
                        user.getId()
                );
    }

    @Test
    void shouldRejectMissingUser() {
        when(userRepository.findByPublicIdForUpdate(
                user.getPublicId()
        )).thenReturn(Optional.empty());

        var exception = assertThrows(
                SessionException.class,
                () -> service.updateProfile(
                        user.getPublicId(),
                        session.getPublicId(),
                        request()
                )
        );

        assertEquals(
                IdentityErrorCode.USER_NOT_FOUND,
                exception.getErrorCode()
        );

        verifyNoInteractions(sessionRepository);
    }

    @Test
    void shouldRejectDisabledAccount() {
        user.disable();

        givenUser();

        assertThrows(
                SessionException.class,
                () -> service.updateProfile(
                        user.getPublicId(),
                        session.getPublicId(),
                        request()
                )
        );

        verifyNoInteractions(sessionRepository);

        assertEquals(
                "BizOS Test Owner",
                user.getFullName()
        );
    }

    @Test
    void shouldRejectMissingSession() {
        givenUser();

        when(sessionRepository.findOwnedSessionForUpdate(
                session.getPublicId(),
                user.getId()
        )).thenReturn(Optional.empty());

        assertThrows(
                SessionException.class,
                () -> service.updateProfile(
                        user.getPublicId(),
                        session.getPublicId(),
                        request()
                )
        );

        assertEquals(
                "BizOS Test Owner",
                user.getFullName()
        );
    }

    @Test
    void shouldRejectRevokedSession() {
        session.revoke();

        givenSession();

        assertThrows(
                SessionException.class,
                () -> service.updateProfile(
                        user.getPublicId(),
                        session.getPublicId(),
                        request()
                )
        );

        assertEquals(
                "BizOS Test Owner",
                user.getFullName()
        );
    }

    @Test
    void shouldRejectExpiredSession() {
        ReflectionTestUtils.setField(
                session,
                "expiresAt",
                Instant.now().minusSeconds(1)
        );

        givenSession();

        assertThrows(
                SessionException.class,
                () -> service.updateProfile(
                        user.getPublicId(),
                        session.getPublicId(),
                        request()
                )
        );
    }
}
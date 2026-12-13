package com.bizos.core.identity.api.dto.response;

import com.bizos.core.identity.domain.enums.UserStatus;
import com.bizos.core.identity.domain.model.User;
import com.bizos.core.identity.domain.model.UserSession;
import com.bizos.core.identity.infrastructure.token.AccessToken;

import org.junit.jupiter.api.Test;

import java.time.Instant;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class LoginResponseTest {

    @Test
    void shouldMapUserResponse() {
        User user = mock(User.class);

        when(user.getPublicId()).thenReturn("user-public-id");
        when(user.getFullName()).thenReturn("Nguyen Van A");
        when(user.getEmail()).thenReturn("owner@example.com");
        when(user.getAvatarUrl()).thenReturn(null);
        when(user.getStatus()).thenReturn(UserStatus.ACTIVE);
        when(user.isEmailVerified()).thenReturn(true);

        LoginUserResponse response = LoginUserResponse.from(user);

        assertEquals("user-public-id", response.publicId());
        assertEquals("Nguyen Van A", response.fullName());
        assertEquals("owner@example.com", response.email());
        assertNull(response.avatarUrl());
        assertEquals(UserStatus.ACTIVE, response.status());
        assertTrue(response.emailVerified());
    }

    @Test
    void shouldMapSessionResponse() {
        UserSession session = mock(UserSession.class);

        Instant expiresAt = Instant.parse(
                "2027-01-12T15:47:00Z"
        );

        when(session.getPublicId()).thenReturn("session-public-id");
        when(session.getExpiresAt()).thenReturn(expiresAt);

        LoginSessionResponse response =
                LoginSessionResponse.from(session);

        assertEquals("session-public-id", response.publicId());
        assertEquals(expiresAt, response.expiresAt());
    }

    @Test
    void shouldCreateCompleteLoginResponse() {
        User user = mock(User.class);
        UserSession session = mock(UserSession.class);
        AccessToken accessToken = mock(AccessToken.class);

        Instant expiresAt = Instant.parse(
                "2027-01-12T15:47:00Z"
        );

        when(user.getPublicId()).thenReturn("user-public-id");
        when(user.getFullName()).thenReturn("Nguyen Van A");
        when(user.getEmail()).thenReturn("owner@example.com");
        when(user.getStatus()).thenReturn(UserStatus.ACTIVE);
        when(user.isEmailVerified()).thenReturn(true);

        when(session.getPublicId()).thenReturn("session-public-id");
        when(session.getExpiresAt()).thenReturn(expiresAt);

        when(accessToken.value()).thenReturn("sample-access-token");
        when(accessToken.tokenType()).thenReturn("Bearer");
        when(accessToken.expiresIn()).thenReturn(900L);

        LoginResponse response = LoginResponse.from(
                accessToken,
                user,
                session
        );

        assertEquals("sample-access-token", response.accessToken());
        assertEquals("Bearer", response.tokenType());
        assertEquals(900L, response.expiresIn());

        assertEquals(
                "user-public-id",
                response.user().publicId()
        );

        assertEquals(
                "session-public-id",
                response.session().publicId()
        );
    }

    @Test
    void shouldNotExposeAccessTokenInToString() {
        LoginResponse response = new LoginResponse(
                "sensitive-access-token",
                "Bearer",
                900L,
                null,
                null
        );

        assertFalse(
                response.toString().contains("sensitive-access-token")
        );
    }

    @Test
    void shouldNotExposeUserInformationInToString() {
        LoginUserResponse response = new LoginUserResponse(
                "user-public-id",
                "Nguyen Van A",
                "owner@example.com",
                null,
                UserStatus.ACTIVE,
                true
        );

        assertFalse(response.toString().contains("owner@example.com"));
        assertFalse(response.toString().contains("Nguyen Van A"));
    }

    @Test
    void shouldRejectNullUser() {
        assertThrows(
                NullPointerException.class,
                () -> LoginUserResponse.from(null)
        );
    }

    @Test
    void shouldRejectNullSession() {
        assertThrows(
                NullPointerException.class,
                () -> LoginSessionResponse.from(null)
        );
    }
}
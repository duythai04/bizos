package com.bizos.core.identity.application.service;

import com.bizos.core.identity.application.model.AuthenticatedCredential;
import com.bizos.core.identity.domain.enums.UserStatus;
import com.bizos.core.identity.domain.exception.IdentityErrorCode;
import com.bizos.core.identity.domain.exception.LoginException;
import com.bizos.core.identity.domain.model.User;
import com.bizos.core.identity.domain.model.UserCredential;
import com.bizos.core.identity.domain.repository.UserCredentialRepository;
import com.bizos.core.identity.domain.repository.UserRepository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.Instant;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class CredentialAuthenticationServiceTest {

    private static final String EMAIL = "owner@example.com";

    private static final String PASSWORD =
            "ExamplePassword123!";

    private static final String PASSWORD_HASH =
            "sample-password-hash";

    private static final String DUMMY_HASH =
            "sample-dummy-hash";

    private static final Instant PASSWORD_CHANGED_AT =
            Instant.parse("2026-12-13T10:00:00Z");

    private UserRepository userRepository;
    private UserCredentialRepository credentialRepository;
    private PasswordEncoder passwordEncoder;

    private CredentialAuthenticationService service;

    @BeforeEach
    void setUp() {
        userRepository = mock(UserRepository.class);

        credentialRepository =
                mock(UserCredentialRepository.class);

        passwordEncoder = mock(PasswordEncoder.class);

        when(passwordEncoder.encode(anyString()))
                .thenReturn(DUMMY_HASH);

        service = new CredentialAuthenticationService(
                userRepository,
                credentialRepository,
                passwordEncoder
        );
    }

    @Test
    void shouldAuthenticateValidCredentials() {
        mockExistingCredential();

        when(passwordEncoder.matches(
                PASSWORD,
                PASSWORD_HASH
        )).thenReturn(true);

        AuthenticatedCredential result =
                service.authenticate(EMAIL, PASSWORD);

        assertEquals(1L, result.userId());
        assertEquals("user-public-id", result.userPublicId());
        assertEquals(PASSWORD_HASH, result.passwordHash());

        assertEquals(
                PASSWORD_CHANGED_AT,
                result.passwordChangedAt()
        );

        verify(passwordEncoder).matches(
                PASSWORD,
                PASSWORD_HASH
        );
    }

    @Test
    void shouldNormalizeEmail() {
        mockExistingCredential();

        when(passwordEncoder.matches(
                PASSWORD,
                PASSWORD_HASH
        )).thenReturn(true);

        service.authenticate(
                "  OWNER@EXAMPLE.COM  ",
                PASSWORD
        );

        verify(userRepository).findByEmail(EMAIL);
    }

    @Test
    void shouldRejectUnknownUser() {
        when(userRepository.findByEmail(EMAIL))
                .thenReturn(Optional.empty());

        LoginException exception = assertThrows(
                LoginException.class,
                () -> service.authenticate(EMAIL, PASSWORD)
        );

        assertEquals(
                IdentityErrorCode.INVALID_CREDENTIALS,
                exception.getErrorCode()
        );

        assertEquals(
                "Invalid email or password",
                exception.getMessage()
        );

        verify(passwordEncoder).matches(
                PASSWORD,
                DUMMY_HASH
        );

        verifyNoInteractions(credentialRepository);
    }

    @Test
    void shouldRejectMissingCredential() {
        User user = mock(User.class);

        when(user.getId()).thenReturn(1L);

        when(userRepository.findByEmail(EMAIL))
                .thenReturn(Optional.of(user));

        when(credentialRepository.findById(1L))
                .thenReturn(Optional.empty());

        LoginException exception = assertThrows(
                LoginException.class,
                () -> service.authenticate(EMAIL, PASSWORD)
        );

        assertEquals(
                IdentityErrorCode.INVALID_CREDENTIALS,
                exception.getErrorCode()
        );

        verify(passwordEncoder).matches(
                PASSWORD,
                DUMMY_HASH
        );
    }

    @Test
    void shouldRejectIncorrectPassword() {
        mockExistingCredential();

        when(passwordEncoder.matches(
                PASSWORD,
                PASSWORD_HASH
        )).thenReturn(false);

        LoginException exception = assertThrows(
                LoginException.class,
                () -> service.authenticate(EMAIL, PASSWORD)
        );

        assertEquals(
                IdentityErrorCode.INVALID_CREDENTIALS,
                exception.getErrorCode()
        );

        assertEquals(
                "Invalid email or password",
                exception.getMessage()
        );
    }

    @Test
    void shouldReturnSameErrorForUnknownUserAndWrongPassword() {
        when(userRepository.findByEmail(EMAIL))
                .thenReturn(Optional.empty());

        LoginException unknownUser = assertThrows(
                LoginException.class,
                () -> service.authenticate(EMAIL, PASSWORD)
        );

        mockExistingCredential();

        when(passwordEncoder.matches(
                PASSWORD,
                PASSWORD_HASH
        )).thenReturn(false);

        LoginException wrongPassword = assertThrows(
                LoginException.class,
                () -> service.authenticate(EMAIL, PASSWORD)
        );

        assertEquals(
                unknownUser.getErrorCode(),
                wrongPassword.getErrorCode()
        );

        assertEquals(
                unknownUser.getMessage(),
                wrongPassword.getMessage()
        );
    }

    @Test
    void shouldRejectNullEmail() {
        assertThrows(
                LoginException.class,
                () -> service.authenticate(null, PASSWORD)
        );

        verifyNoInteractions(userRepository);
        verifyNoInteractions(credentialRepository);
    }

    @Test
    void shouldRejectBlankEmail() {
        assertThrows(
                LoginException.class,
                () -> service.authenticate(" ", PASSWORD)
        );

        verifyNoInteractions(userRepository);
    }

    @Test
    void shouldRejectNullPassword() {
        assertThrows(
                LoginException.class,
                () -> service.authenticate(EMAIL, null)
        );

        verifyNoInteractions(userRepository);
    }

    @Test
    void shouldRejectBlankPassword() {
        assertThrows(
                LoginException.class,
                () -> service.authenticate(EMAIL, " ")
        );

        verifyNoInteractions(userRepository);
    }

    @Test
    void shouldRejectPasswordLongerThan72Bytes() {
        assertThrows(
                LoginException.class,
                () -> service.authenticate(
                        EMAIL,
                        "a".repeat(73)
                )
        );

        verifyNoInteractions(userRepository);
    }

    @Test
    void shouldRejectUnicodePasswordLongerThan72Bytes() {
        assertThrows(
                LoginException.class,
                () -> service.authenticate(
                        EMAIL,
                        "ế".repeat(25)
                )
        );

        verifyNoInteractions(userRepository);
    }

    @Test
    void shouldRejectEmailLongerThan254Characters() {
        assertThrows(
                LoginException.class,
                () -> service.authenticate(
                        "a".repeat(255),
                        PASSWORD
                )
        );

        verifyNoInteractions(userRepository);
    }

    @Test
    void shouldPreservePasswordExactly() {
        mockExistingCredential();

        String password = "  ExamplePassword123!  ";

        when(passwordEncoder.matches(
                password,
                PASSWORD_HASH
        )).thenReturn(true);

        service.authenticate(EMAIL, password);

        verify(passwordEncoder).matches(
                password,
                PASSWORD_HASH
        );
    }

    @Test
    void shouldGenerateDummyHashOnlyOnce() {
        when(userRepository.findByEmail(EMAIL))
                .thenReturn(Optional.empty());

        for (int i = 0; i < 3; i++) {
            assertThrows(
                    LoginException.class,
                    () -> service.authenticate(EMAIL, PASSWORD)
            );
        }

        verify(passwordEncoder, times(1))
                .encode(anyString());

        verify(passwordEncoder, times(3))
                .matches(PASSWORD, DUMMY_HASH);
    }

    @Test
    void shouldRejectUnknownUserEvenWhenDummyHashMatches() {
        when(userRepository.findByEmail(EMAIL))
                .thenReturn(Optional.empty());

        when(passwordEncoder.matches(
                PASSWORD,
                DUMMY_HASH
        )).thenReturn(true);

        assertThrows(
                LoginException.class,
                () -> service.authenticate(EMAIL, PASSWORD)
        );
    }

    @Test
    void shouldNotValidateAccountStatusAtCredentialStage() {
        User user = mockExistingCredential();

        when(user.getStatus())
                .thenReturn(UserStatus.PENDING_VERIFICATION);

        when(passwordEncoder.matches(
                PASSWORD,
                PASSWORD_HASH
        )).thenReturn(true);

        AuthenticatedCredential result =
                service.authenticate(EMAIL, PASSWORD);

        assertNotNull(result);

        verify(user, never()).getStatus();
        verify(user, never()).canLogin();
    }

    @Test
    void shouldNotExposePasswordHashInToString() {
        AuthenticatedCredential credential =
                new AuthenticatedCredential(
                        1L,
                        "user-public-id",
                        PASSWORD_HASH,
                        PASSWORD_CHANGED_AT
                );

        assertFalse(
                credential.toString().contains(PASSWORD_HASH)
        );

        assertTrue(
                credential.toString().contains("REDACTED")
        );
    }

    @Test
    void shouldAuthenticateUsingRealBCrypt() {
        PasswordEncoder realEncoder =
                new BCryptPasswordEncoder(12);

        CredentialAuthenticationService realService =
                new CredentialAuthenticationService(
                        userRepository,
                        credentialRepository,
                        realEncoder
                );

        User user = mock(User.class);
        UserCredential credential = mock(UserCredential.class);

        String hash = realEncoder.encode(PASSWORD);

        when(user.getId()).thenReturn(1L);

        when(user.getPublicId())
                .thenReturn("user-public-id");

        when(credential.getPasswordHash())
                .thenReturn(hash);

        when(credential.getPasswordChangedAt())
                .thenReturn(PASSWORD_CHANGED_AT);

        when(userRepository.findByEmail(EMAIL))
                .thenReturn(Optional.of(user));

        when(credentialRepository.findById(1L))
                .thenReturn(Optional.of(credential));

        AuthenticatedCredential result =
                realService.authenticate(EMAIL, PASSWORD);

        assertEquals(1L, result.userId());

        assertThrows(
                LoginException.class,
                () -> realService.authenticate(
                        EMAIL,
                        "IncorrectPassword123!"
                )
        );
    }

    private User mockExistingCredential() {
        User user = mock(User.class);

        UserCredential credential =
                mock(UserCredential.class);

        when(user.getId()).thenReturn(1L);

        when(user.getPublicId())
                .thenReturn("user-public-id");

        when(credential.getPasswordHash())
                .thenReturn(PASSWORD_HASH);

        when(credential.getPasswordChangedAt())
                .thenReturn(PASSWORD_CHANGED_AT);

        when(userRepository.findByEmail(EMAIL))
                .thenReturn(Optional.of(user));

        when(credentialRepository.findById(1L))
                .thenReturn(Optional.of(credential));

        return user;
    }
}
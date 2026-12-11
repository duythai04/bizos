package com.bizos.core.identity.application.service;

import com.bizos.core.identity.api.dto.request.RegisterRequest;
import com.bizos.core.identity.api.dto.response.RegisterResponse;
import com.bizos.core.identity.domain.event.UserRegisteredEvent;
import com.bizos.core.identity.domain.exception.RegistrationException;
import com.bizos.core.identity.domain.model.User;
import com.bizos.core.identity.domain.model.UserCredential;
import com.bizos.core.identity.domain.repository.UserCredentialRepository;
import com.bizos.core.identity.domain.repository.UserRepository;
import com.bizos.core.identity.infrastructure.token.EmailVerificationToken;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.Instant;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class RegistrationIntegrationServiceTest {

    private UserRepository userRepository;
    private UserCredentialRepository credentialRepository;
    private PasswordEncoder passwordEncoder;
    private EmailVerificationService verificationService;
    private ApplicationEventPublisher eventPublisher;
    private RegistrationService service;

    @BeforeEach
    void setUp() {

        userRepository = mock(UserRepository.class);
        credentialRepository = mock(UserCredentialRepository.class);
        passwordEncoder = mock(PasswordEncoder.class);

        verificationService =
                mock(EmailVerificationService.class);

        eventPublisher =
                mock(ApplicationEventPublisher.class);

        service = new RegistrationService(
                userRepository,
                credentialRepository,
                passwordEncoder,
                new PasswordPolicy(),
                verificationService,
                eventPublisher
        );

        when(passwordEncoder.encode(anyString()))
                .thenReturn("encoded-password");

        when(userRepository.saveAndFlush(any(User.class)))
                .thenAnswer(invocation -> {

                    User user = invocation.getArgument(0);

                    ReflectionTestUtils.setField(user, "id", 1L);

                    ReflectionTestUtils.setField(
                            user,
                            "createdAt",
                            Instant.now()
                    );

                    return user;
                });
    }

    private RegisterRequest createRequest() {

        return new RegisterRequest(
                "Nguyen Van Test",
                "test@example.com",
                "BizOS-Test-Password-2026",
                "BizOS-Test-Password-2026"
        );
    }

    private EmailVerificationToken createToken() {

        return new EmailVerificationToken(
                "user-public-id",
                "test@example.com",
                "Nguyen Van Test",
                "A".repeat(43),
                Instant.now().plusSeconds(86400)
        );
    }

    @Test
    void shouldRegisterUserAndIssueVerificationToken() {

        when(verificationService.issueToken(1L))
                .thenReturn(Optional.of(createToken()));

        RegisterResponse response =
                service.register(createRequest());

        assertEquals("test@example.com", response.email());
        assertEquals("PENDING_VERIFICATION", response.status());
        assertFalse(response.emailVerified());

        verify(userRepository).saveAndFlush(any(User.class));

        verify(credentialRepository)
                .save(any(UserCredential.class));

        verify(verificationService).issueToken(1L);

        verify(eventPublisher)
                .publishEvent(any(UserRegisteredEvent.class));
    }

    @Test
    void shouldPublishRegistrationEvent() {

        EmailVerificationToken token = createToken();

        when(verificationService.issueToken(1L))
                .thenReturn(Optional.of(token));

        service.register(createRequest());

        ArgumentCaptor<UserRegisteredEvent> captor =
                ArgumentCaptor.forClass(UserRegisteredEvent.class);

        verify(eventPublisher).publishEvent(captor.capture());

        UserRegisteredEvent event = captor.getValue();

        assertEquals(token.userPublicId(), event.userPublicId());
        assertEquals(token.email(), event.email());
        assertEquals(token.fullName(), event.fullName());
        assertEquals(token.rawToken(), event.verificationToken());
        assertEquals(token.expiresAt(), event.tokenExpiresAt());
    }

    @Test
    void shouldRejectDuplicateEmailWithoutPublishingEvent() {

        when(userRepository.existsByEmail("test@example.com"))
                .thenReturn(true);

        assertThrows(
                RegistrationException.class,
                () -> service.register(createRequest())
        );

        verifyNoInteractions(
                credentialRepository,
                verificationService,
                eventPublisher
        );

        verify(userRepository, never())
                .saveAndFlush(any(User.class));
    }

    @Test
    void shouldNotPublishEventWhenTokenIssuanceFails() {

        when(verificationService.issueToken(1L))
                .thenReturn(Optional.empty());

        assertThrows(
                IllegalStateException.class,
                () -> service.register(createRequest())
        );

        verifyNoInteractions(eventPublisher);
    }

    @Test
    void shouldNotPublishEventWhenUserPersistenceFails() {

        when(userRepository.saveAndFlush(any(User.class)))
                .thenThrow(
                        new IllegalStateException("Database unavailable")
                );

        assertThrows(
                IllegalStateException.class,
                () -> service.register(createRequest())
        );

        verifyNoInteractions(
                credentialRepository,
                verificationService,
                eventPublisher
        );
    }

    @Test
    void shouldNotPublishEventWhenCredentialPersistenceFails() {

        when(credentialRepository.save(any(UserCredential.class)))
                .thenThrow(
                        new IllegalStateException("Credential persistence failed")
                );

        assertThrows(
                IllegalStateException.class,
                () -> service.register(createRequest())
        );

        verifyNoInteractions(
                verificationService,
                eventPublisher
        );
    }
}
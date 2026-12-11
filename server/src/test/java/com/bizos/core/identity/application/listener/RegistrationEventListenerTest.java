package com.bizos.core.identity.application.listener;

import com.bizos.core.identity.application.service.VerificationEmailService;
import com.bizos.core.identity.domain.event.UserRegisteredEvent;
import com.bizos.core.identity.infrastructure.token.EmailVerificationToken;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.mail.MailSendException;

import java.time.Instant;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class RegistrationEventListenerTest {

    private VerificationEmailService emailService;
    private RegistrationEventListener listener;

    @BeforeEach
    void setUp() {

        emailService = mock(VerificationEmailService.class);

        listener = new RegistrationEventListener(emailService);
    }

    private UserRegisteredEvent createEvent() {

        return new UserRegisteredEvent(
                "user-public-id",
                "test@example.com",
                "Nguyen Van Test",
                "A".repeat(43),
                Instant.now().plusSeconds(86400),
                Instant.now()
        );
    }

    @Test
    void shouldSendVerificationEmail() {

        UserRegisteredEvent event = createEvent();

        listener.handle(event);

        verify(emailService).send(any(EmailVerificationToken.class));
    }

    @Test
    void shouldMapEventToVerificationToken() {

        UserRegisteredEvent event = createEvent();

        listener.handle(event);

        ArgumentCaptor<EmailVerificationToken> captor =
                ArgumentCaptor.forClass(EmailVerificationToken.class);

        verify(emailService).send(captor.capture());

        EmailVerificationToken token = captor.getValue();

        assertEquals(event.userPublicId(), token.userPublicId());
        assertEquals(event.email(), token.email());
        assertEquals(event.fullName(), token.fullName());
        assertEquals(event.verificationToken(), token.rawToken());
        assertEquals(event.tokenExpiresAt(), token.expiresAt());
    }

    @Test
    void shouldHandleSmtpFailure() {

        doThrow(new MailSendException("SMTP unavailable"))
                .when(emailService)
                .send(any(EmailVerificationToken.class));

        assertDoesNotThrow(
                () -> listener.handle(createEvent())
        );
    }

    @Test
    void shouldHandleTemplateFailure() {

        doThrow(new IllegalStateException("Template unavailable"))
                .when(emailService)
                .send(any(EmailVerificationToken.class));

        assertDoesNotThrow(
                () -> listener.handle(createEvent())
        );
    }

    @Test
    void shouldNotExposeTokenInEventToString() {

        UserRegisteredEvent event = createEvent();

        assertFalse(
                event.toString().contains(event.verificationToken())
        );

        assertFalse(
                event.toString().contains(event.email())
        );
    }
}
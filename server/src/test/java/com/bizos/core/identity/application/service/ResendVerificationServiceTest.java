package com.bizos.core.identity.application.service;

import com.bizos.core.identity.domain.model.User;
import com.bizos.core.identity.domain.repository.UserRepository;
import com.bizos.core.identity.infrastructure.token.EmailVerificationToken;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.mail.MailSendException;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.Instant;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

class ResendVerificationServiceTest {

    private UserRepository userRepository;
    private EmailVerificationService verificationService;
    private VerificationEmailService emailService;
    private IdentityRateLimitService rateLimitService;
    private ResendVerificationService service;

    @BeforeEach
    void setUp() {
        userRepository = mock(UserRepository.class);

        verificationService =
                mock(EmailVerificationService.class);

        emailService =
                mock(VerificationEmailService.class);

        rateLimitService =
                mock(IdentityRateLimitService.class);

        when(rateLimitService.allowResendEmail(anyString()))
                .thenReturn(true);

        service = new ResendVerificationService(
                userRepository,
                verificationService,
                emailService,
                rateLimitService
        );
    }

    private User createUser() {
        User user = User.register(
                "test@example.com",
                "Nguyen Van Test"
        );

        ReflectionTestUtils.setField(user, "id", 1L);

        return user;
    }

    private EmailVerificationToken createToken(User user) {
        return new EmailVerificationToken(
                user.getPublicId(),
                user.getEmail(),
                user.getFullName(),
                "A".repeat(43),
                Instant.now().plusSeconds(86400)
        );
    }

    @Test
    void shouldResendVerificationEmail() {
        User user = createUser();

        EmailVerificationToken token = createToken(user);

        when(userRepository.findByEmail("test@example.com"))
                .thenReturn(Optional.of(user));

        when(verificationService.issueToken(1L))
                .thenReturn(Optional.of(token));

        service.resend("test@example.com");

        verify(rateLimitService)
                .allowResendEmail("test@example.com");

        verify(userRepository)
                .findByEmail("test@example.com");

        verify(verificationService).issueToken(1L);

        verify(emailService).send(token);
    }

    @Test
    void shouldNormalizeEmail() {
        when(userRepository.findByEmail("test@example.com"))
                .thenReturn(Optional.empty());

        service.resend(" TEST@EXAMPLE.COM ");

        verify(rateLimitService)
                .allowResendEmail("test@example.com");

        verify(userRepository)
                .findByEmail("test@example.com");

        verifyNoInteractions(
                verificationService,
                emailService
        );
    }

    @Test
    void shouldIgnoreUnknownEmail() {
        when(userRepository.findByEmail("unknown@example.com"))
                .thenReturn(Optional.empty());

        service.resend("unknown@example.com");

        verify(rateLimitService)
                .allowResendEmail("unknown@example.com");

        verify(userRepository)
                .findByEmail("unknown@example.com");

        verifyNoInteractions(
                verificationService,
                emailService
        );
    }

    @Test
    void shouldIgnoreVerifiedAccount() {
        User user = createUser();

        user.verifyEmail();

        when(userRepository.findByEmail("test@example.com"))
                .thenReturn(Optional.of(user));

        service.resend("test@example.com");

        verify(rateLimitService)
                .allowResendEmail("test@example.com");

        verifyNoInteractions(
                verificationService,
                emailService
        );
    }

    @Test
    void shouldIgnoreDisabledAccount() {
        User user = createUser();

        user.disable();

        when(userRepository.findByEmail("test@example.com"))
                .thenReturn(Optional.of(user));

        service.resend("test@example.com");

        verify(rateLimitService)
                .allowResendEmail("test@example.com");

        verifyNoInteractions(
                verificationService,
                emailService
        );
    }

    @Test
    void shouldIgnoreTokenIssuanceRejection() {
        User user = createUser();

        when(userRepository.findByEmail("test@example.com"))
                .thenReturn(Optional.of(user));

        when(verificationService.issueToken(1L))
                .thenReturn(Optional.empty());

        service.resend("test@example.com");

        verify(rateLimitService)
                .allowResendEmail("test@example.com");

        verify(verificationService).issueToken(1L);

        verifyNoInteractions(emailService);
    }

    @Test
    void shouldHandleEmailDeliveryFailure() {
        User user = createUser();

        EmailVerificationToken token = createToken(user);

        when(userRepository.findByEmail("test@example.com"))
                .thenReturn(Optional.of(user));

        when(verificationService.issueToken(1L))
                .thenReturn(Optional.of(token));

        doThrow(new MailSendException("SMTP unavailable"))
                .when(emailService)
                .send(token);

        assertDoesNotThrow(
                () -> service.resend("test@example.com")
        );

        verify(rateLimitService)
                .allowResendEmail("test@example.com");

        verify(emailService).send(token);
    }

    @Test
    void shouldNotSendEmailWhenRateLimitExceeded() {
        when(rateLimitService.allowResendEmail("test@example.com"))
                .thenReturn(false);

        assertDoesNotThrow(
                () -> service.resend("test@example.com")
        );

        verify(rateLimitService)
                .allowResendEmail("test@example.com");

        verifyNoInteractions(
                userRepository,
                verificationService,
                emailService
        );
    }
}
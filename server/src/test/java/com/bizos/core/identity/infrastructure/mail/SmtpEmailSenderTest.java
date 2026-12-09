package com.bizos.core.identity.infrastructure.mail;

import com.bizos.core.identity.infrastructure.config.MailProperties;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.mail.javamail.JavaMailSenderImpl;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertTrue;

@EnabledIfEnvironmentVariable(
        named = "BIZOS_SMTP_TEST",
        matches = "true"
)
class SmtpEmailSenderTest {

    @Test
    void shouldSendVerificationEmail() {

        JavaMailSenderImpl mailSender = new JavaMailSenderImpl();

        mailSender.setHost("127.0.0.1");
        mailSender.setPort(1025);
        mailSender.setDefaultEncoding("UTF-8");

        mailSender.getJavaMailProperties().setProperty(
                "mail.smtp.connectiontimeout", "5000"
        );

        mailSender.getJavaMailProperties().setProperty(
                "mail.smtp.timeout", "5000"
        );

        mailSender.getJavaMailProperties().setProperty(
                "mail.smtp.writetimeout", "5000"
        );

        MailProperties properties = new MailProperties(
                "no-reply@bizos.local",
                "BizOS"
        );

        SmtpEmailSender emailSender = new SmtpEmailSender(
                mailSender,
                properties
        );

        EmailTemplateService templateService =
                new EmailTemplateService();

        String html = templateService.renderVerificationEmail(
                "Nguyễn Văn Test",
                "http://localhost:5173/auth/verify-email?token=test-token",
                24
        );

        assertTrue(html.contains("Nguyễn Văn Test"));
        assertTrue(html.contains("test-token"));
        assertTrue(html.contains("24 giờ"));

        assertDoesNotThrow(() ->
                emailSender.sendHtml(
                        "test@example.com",
                        "BizOS - Xác thực tài khoản",
                        html
                )
        );
    }
}
package com.bizos.core.identity.application.service;

import com.bizos.core.identity.application.port.EmailSender;
import com.bizos.core.identity.infrastructure.config.PasswordResetProperties;
import com.bizos.core.identity.infrastructure.mail.EmailTemplateService;
import com.bizos.core.identity.infrastructure.mail.PasswordResetLinkBuilder;
import com.bizos.core.identity.infrastructure.token.PasswordResetToken;

import org.springframework.stereotype.Service;

@Service
public class PasswordResetEmailService {

    private final EmailSender emailSender;
    private final EmailTemplateService templateService;
    private final PasswordResetLinkBuilder linkBuilder;
    private final PasswordResetProperties properties;

    public PasswordResetEmailService(
            EmailSender emailSender,
            EmailTemplateService templateService,
            PasswordResetLinkBuilder linkBuilder,
            PasswordResetProperties properties
    ) {
        this.emailSender = emailSender;
        this.templateService = templateService;
        this.linkBuilder = linkBuilder;
        this.properties = properties;
    }

    public void send(PasswordResetToken token) {

        String resetUrl = linkBuilder.build(
                token.rawToken()
        );

        long expirationMinutes = Math.max(
                1,
                properties.ttl().toMinutes()
        );

        String htmlContent =
                templateService.renderPasswordResetEmail(
                        token.fullName(),
                        resetUrl,
                        expirationMinutes
                );

        emailSender.sendHtml(
                token.email(),
                "BizOS - Đặt lại mật khẩu",
                htmlContent
        );
    }
}
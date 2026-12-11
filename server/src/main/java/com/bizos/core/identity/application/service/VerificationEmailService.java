package com.bizos.core.identity.application.service;

import com.bizos.core.identity.application.port.EmailSender;
import com.bizos.core.identity.infrastructure.config.EmailVerificationProperties;
import com.bizos.core.identity.infrastructure.mail.EmailTemplateService;
import com.bizos.core.identity.infrastructure.mail.VerificationLinkBuilder;
import com.bizos.core.identity.infrastructure.token.EmailVerificationToken;
import org.springframework.stereotype.Service;

@Service
public class VerificationEmailService {

    private final EmailSender emailSender;
    private final EmailTemplateService templateService;
    private final VerificationLinkBuilder linkBuilder;
    private final EmailVerificationProperties properties;

    public VerificationEmailService(
            EmailSender emailSender,
            EmailTemplateService templateService,
            VerificationLinkBuilder linkBuilder,
            EmailVerificationProperties properties
    ) {
        this.emailSender = emailSender;
        this.templateService = templateService;
        this.linkBuilder = linkBuilder;
        this.properties = properties;
    }

    public void send(EmailVerificationToken token) {

        String verificationUrl =
                linkBuilder.build(token.rawToken());

        long expirationHours = Math.max(
                1,
                properties.ttl().toHours()
        );

        String htmlContent =
                templateService.renderVerificationEmail(
                        token.fullName(),
                        verificationUrl,
                        expirationHours
                );

        emailSender.sendHtml(
                token.email(),
                "BizOS - Xác thực tài khoản",
                htmlContent
        );
    }
}
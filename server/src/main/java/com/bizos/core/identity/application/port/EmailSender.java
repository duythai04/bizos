package com.bizos.core.identity.application.port;

public interface EmailSender {

    void sendHtml(
            String recipient,
            String subject,
            String htmlContent
    );
}
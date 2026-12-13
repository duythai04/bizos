package com.bizos.core.identity.infrastructure.web;

import com.bizos.core.identity.application.model.SessionClientContext;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.stereotype.Component;

import java.util.Objects;

@Component
public class SessionClientContextResolver {

    public SessionClientContext resolve(
            HttpServletRequest request
    ) {
        Objects.requireNonNull(request);

        String ipAddress = resolveIpAddress(request);

        String userAgent = request.getHeader(
                "User-Agent"
        );

        return new SessionClientContext(
                ipAddress,
                userAgent
        );
    }

    private String resolveIpAddress(
            HttpServletRequest request
    ) {
        String remoteAddress = request.getRemoteAddr();

        if (remoteAddress == null
                || remoteAddress.isBlank()) {
            return null;
        }

        if ("0:0:0:0:0:0:0:1".equals(remoteAddress)
                || "::1".equals(remoteAddress)) {
            return "127.0.0.1";
        }

        return remoteAddress;
    }
}
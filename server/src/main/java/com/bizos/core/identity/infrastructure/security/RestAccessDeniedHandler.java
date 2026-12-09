package com.bizos.core.identity.infrastructure.security;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.security.web.csrf.CsrfException;
import org.springframework.stereotype.Component;

import java.io.IOException;

@Component
public class RestAccessDeniedHandler
        implements AccessDeniedHandler {

    private final SecurityErrorWriter errorWriter;

    public RestAccessDeniedHandler(
            SecurityErrorWriter errorWriter
    ) {
        this.errorWriter = errorWriter;
    }

    @Override
    public void handle(
            HttpServletRequest request,
            HttpServletResponse response,
            AccessDeniedException exception
    ) throws IOException {

        if (exception instanceof CsrfException) {
            errorWriter.write(
                    request,
                    response,
                    HttpServletResponse.SC_FORBIDDEN,
                    "INVALID_CSRF_TOKEN",
                    "Missing or invalid CSRF token"
            );

            return;
        }

        errorWriter.write(
                request,
                response,
                HttpServletResponse.SC_FORBIDDEN,
                "ACCESS_DENIED",
                "You do not have permission to access this resource"
        );
    }
}
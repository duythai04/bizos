package com.bizos.core.identity.api.controller;

import com.bizos.core.identity.application.service.EmailVerificationService;
import com.bizos.core.identity.domain.exception.EmailVerificationExceptionHandler;
import com.bizos.core.identity.infrastructure.token.EmailVerificationResult;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.validation.beanvalidation.LocalValidatorFactoryBean;

import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class EmailVerificationControllerTest {

    private static final String ENDPOINT =
            "/api/v1/auth/verify-email";

    private static final String VALID_TOKEN =
            "A".repeat(43);

    private EmailVerificationService service;
    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        service = mock(EmailVerificationService.class);

        LocalValidatorFactoryBean validator =
                new LocalValidatorFactoryBean();

        validator.afterPropertiesSet();

        mockMvc = MockMvcBuilders
                .standaloneSetup(
                        new EmailVerificationController(service)
                )
                .setControllerAdvice(
                        new EmailVerificationExceptionHandler()
                )
                .setValidator(validator)
                .build();
    }

    @Test
    void shouldVerifyEmailSuccessfully() throws Exception {

        when(service.verifyToken(VALID_TOKEN))
                .thenReturn(EmailVerificationResult.SUCCESS);

        mockMvc.perform(post(ENDPOINT)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody(VALID_TOKEN)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.code").value("SUCCESS"))
                .andExpect(jsonPath("$.data.emailVerified").value(true))
                .andExpect(jsonPath("$.data.status").value("ACTIVE"))
                .andExpect(header().string(
                        "Cache-Control", "no-store"
                ));

        verify(service).verifyToken(VALID_TOKEN);
    }

    @Test
    void shouldRejectInvalidToken() throws Exception {

        assertError(
                EmailVerificationResult.INVALID_TOKEN,
                400,
                "INVALID_TOKEN"
        );
    }

    @Test
    void shouldRejectExpiredToken() throws Exception {

        assertError(
                EmailVerificationResult.TOKEN_EXPIRED,
                400,
                "TOKEN_EXPIRED"
        );
    }

    @Test
    void shouldRejectRevokedToken() throws Exception {

        assertError(
                EmailVerificationResult.TOKEN_REVOKED,
                400,
                "TOKEN_REVOKED"
        );
    }

    @Test
    void shouldRejectUsedToken() throws Exception {

        assertError(
                EmailVerificationResult.TOKEN_ALREADY_USED,
                409,
                "TOKEN_ALREADY_USED"
        );
    }

    @Test
    void shouldRejectIneligibleAccount() throws Exception {

        assertError(
                EmailVerificationResult.ACCOUNT_NOT_ELIGIBLE,
                409,
                "ACCOUNT_NOT_ELIGIBLE"
        );
    }

    @Test
    void shouldRejectMalformedToken() throws Exception {

        mockMvc.perform(post(ENDPOINT)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody("invalid-token")))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(service);
    }

    @Test
    void shouldRejectEmptyToken() throws Exception {

        mockMvc.perform(post(ENDPOINT)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody("")))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(service);
    }

    @Test
    void shouldRejectMissingToken() throws Exception {

        mockMvc.perform(post(ENDPOINT)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(service);
    }

    @Test
    void shouldRejectNullToken() throws Exception {

        mockMvc.perform(post(ENDPOINT)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                    "token": null
                                }
                                """))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(service);
    }

    @Test
    void shouldRejectInvalidJson() throws Exception {

        mockMvc.perform(post(ENDPOINT)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{invalid-json"))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(service);
    }

    private void assertError(
            EmailVerificationResult result,
            int expectedStatus,
            String expectedCode
    ) throws Exception {

        when(service.verifyToken(VALID_TOKEN))
                .thenReturn(result);

        mockMvc.perform(post(ENDPOINT)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody(VALID_TOKEN)))
                .andExpect(status().is(expectedStatus))
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.code").value(expectedCode))
                .andExpect(jsonPath("$.path").value(ENDPOINT))
                .andExpect(jsonPath("$.errors").isArray())
                .andExpect(jsonPath("$.timestamp").exists())
                .andExpect(header().string(
                        "Cache-Control", "no-store"
                ));

        verify(service).verifyToken(VALID_TOKEN);
    }

    private String requestBody(String token) {
        return """
                {
                    "token": "%s"
                }
                """.formatted(token);
    }
}
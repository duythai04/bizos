package com.bizos.integration;

import com.bizos.platform.health.HealthController;
import com.bizos.shared.exception.internal.GlobalExceptionHandler;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.validation.beanvalidation.LocalValidatorFactoryBean;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class ApiIntegrationTest {

    private MockMvc mockMvc;
    private LocalValidatorFactoryBean validator;

    @BeforeEach
    void setUp() {
        validator = new LocalValidatorFactoryBean();
        validator.afterPropertiesSet();

        mockMvc = MockMvcBuilders.standaloneSetup(
                        new HealthController(),
                        new TestApiController()
                )
                .setControllerAdvice(new GlobalExceptionHandler())
                .setValidator(validator)
                .build();
    }

    @AfterEach
    void tearDown() {
        validator.close();
    }

    @Test
    void shouldReturnHealthResponse() throws Exception {
        mockMvc.perform(get("/api/v1/health"))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(
                        MediaType.APPLICATION_JSON
                ))
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.code").value("SUCCESS"))
                .andExpect(jsonPath("$.data.application").value("BizOS"))
                .andExpect(jsonPath("$.data.status").value("UP"))
                .andExpect(jsonPath("$.timestamp").exists());
    }

    @Test
    void shouldReturnStandardSuccessResponse() throws Exception {
        mockMvc.perform(get("/api/test/success"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.code").value("SUCCESS"))
                .andExpect(jsonPath("$.message").value(
                        "Request completed successfully"
                ))
                .andExpect(jsonPath("$.data").value("BizOS"))
                .andExpect(jsonPath("$.timestamp").exists());
    }

    @Test
    void shouldCreateProductSuccessfully() throws Exception {
        String request = """
                {
                    "name": "Coffee",
                    "price": 35000
                }
                """;

        mockMvc.perform(post("/api/test/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(request))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.code").value("CREATED"))
                .andExpect(jsonPath("$.data.name").value("Coffee"))
                .andExpect(jsonPath("$.data.price").value(35000));
    }

    @Test
    void shouldReturnValidationErrors() throws Exception {
        String request = """
                {
                    "name": "",
                    "price": -10000
                }
                """;

        mockMvc.perform(post("/api/test/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(request))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"))
                .andExpect(jsonPath("$.errors", hasSize(2)))
                .andExpect(jsonPath("$.errors[*].field",
                        containsInAnyOrder("name", "price")))
                .andExpect(jsonPath("$.errors[*].message",
                        containsInAnyOrder(
                                "Product name is required",
                                "Price must be greater than zero"
                        )));
    }

    @Test
    void shouldRejectInvalidJson() throws Exception {
        mockMvc.perform(post("/api/test/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{invalid json"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.code").value("BAD_REQUEST"))
                .andExpect(jsonPath("$.message").value(
                        "Invalid request body"
                ));
    }

    @Test
    void shouldRejectMissingRequestParameter() throws Exception {
        mockMvc.perform(get("/api/test/search"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.code").value("BAD_REQUEST"))
                .andExpect(jsonPath("$.message").value(
                        "Missing required parameter: keyword"
                ));
    }

    @Test
    void shouldRejectInvalidPathVariable() throws Exception {
        mockMvc.perform(get("/api/test/products/abc"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.code").value("BAD_REQUEST"))
                .andExpect(jsonPath("$.message").value(
                        "Invalid parameter: id"
                ));
    }

    @Test
    void shouldHandleResourceNotFound() throws Exception {
        mockMvc.perform(get("/api/test/not-found"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.code").value(
                        "RESOURCE_NOT_FOUND"
                ))
                .andExpect(jsonPath("$.message").value(
                        "Product not found"
                ))
                .andExpect(jsonPath("$.path").value(
                        "/api/test/not-found"
                ))
                .andExpect(jsonPath("$.errors").isEmpty());
    }

    @Test
    void shouldHandleBusinessConflict() throws Exception {
        mockMvc.perform(get("/api/test/conflict"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.code").value("CONFLICT"))
                .andExpect(jsonPath("$.message").value(
                        "Order already paid"
                ));
    }

    @Test
    void shouldRejectUnsupportedHttpMethod() throws Exception {
        mockMvc.perform(post("/api/v1/health"))
                .andExpect(status().isMethodNotAllowed())
                .andExpect(header().string("Allow", containsString("GET")))
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.code").value(
                        "METHOD_NOT_ALLOWED"
                ));
    }

    @Test
    void shouldRejectUnsupportedMediaType() throws Exception {
        mockMvc.perform(post("/api/test/products")
                        .contentType(MediaType.TEXT_PLAIN)
                        .content("Coffee"))
                .andExpect(status().isUnsupportedMediaType())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.code").value(
                        "UNSUPPORTED_MEDIA_TYPE"
                ));
    }

    @Test
    void shouldHideInternalErrorDetails() throws Exception {
        mockMvc.perform(get("/api/test/internal-error"))
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.code").value(
                        "INTERNAL_SERVER_ERROR"
                ))
                .andExpect(jsonPath("$.message").value(
                        "An unexpected error occurred"
                ))
                .andExpect(content().string(
                        not(containsString("Sensitive internal information"))
                ));
    }
}
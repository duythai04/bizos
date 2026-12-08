package com.bizos.shared.response;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class ApiResponseTest {

    @Test
    void shouldCreateSuccessResponse() {
        ApiResponse<String> response =
                ApiResponse.success("BizOS");

        assertTrue(response.success());
        assertEquals("SUCCESS", response.code());
        assertEquals(
                "Request completed successfully",
                response.message()
        );
        assertEquals("BizOS", response.data());
        assertNotNull(response.timestamp());
    }

    @Test
    void shouldCreateSuccessResponseWithCustomMessage() {
        ApiResponse<String> response =
                ApiResponse.success(
                        "Product updated successfully",
                        "Coffee"
                );

        assertTrue(response.success());
        assertEquals("SUCCESS", response.code());
        assertEquals(
                "Product updated successfully",
                response.message()
        );
        assertEquals("Coffee", response.data());
    }

    @Test
    void shouldCreateCreatedResponse() {
        ApiResponse<String> response =
                ApiResponse.created("Coffee");

        assertTrue(response.success());
        assertEquals("CREATED", response.code());
        assertEquals(
                "Resource created successfully",
                response.message()
        );
        assertEquals("Coffee", response.data());
        assertNotNull(response.timestamp());
    }

    @Test
    void shouldCreateEmptyResponse() {
        ApiResponse<Void> response =
                ApiResponse.empty();

        assertTrue(response.success());
        assertEquals("SUCCESS", response.code());
        assertNull(response.data());
        assertNotNull(response.timestamp());
    }
}
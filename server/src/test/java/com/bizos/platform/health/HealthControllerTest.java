package com.bizos.platform.health;

import com.bizos.shared.response.ApiResponse;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class HealthControllerTest {

    private HealthController controller;

    @BeforeEach
    void setUp() {
        controller = new HealthController();
    }

    @Test
    void shouldReturnSuccessResponse() {
        ApiResponse<HealthResponse> response = controller.health();

        assertTrue(response.success());
        assertEquals("SUCCESS", response.code());
    }

    @Test
    void shouldReturnCorrectMessage() {
        ApiResponse<HealthResponse> response = controller.health();

        assertEquals(
                "BizOS Platform is running successfully",
                response.message()
        );
    }

    @Test
    void shouldReturnApplicationName() {
        ApiResponse<HealthResponse> response = controller.health();

        assertNotNull(response.data());
        assertEquals("BizOS", response.data().application());
    }

    @Test
    void shouldReturnUpStatus() {
        ApiResponse<HealthResponse> response = controller.health();

        assertNotNull(response.data());
        assertEquals("UP", response.data().status());
    }

    @Test
    void shouldReturnTimestamp() {
        ApiResponse<HealthResponse> response = controller.health();

        assertNotNull(response.timestamp());
    }
}
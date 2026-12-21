package com.bizos.core.identity.api.dto.response;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class ChangePasswordResponseTest {

    @Test
    void shouldCreateSuccessfulResponse() {

        var response = ChangePasswordResponse.success(1);

        assertTrue(response.passwordChanged());

        assertEquals(
                1,

                response.revokedSessions()
        );

        assertTrue(
                response.reauthenticationRequired()
        );
    }

    @Test
    void shouldSupportMultipleRevokedSessions() {

        var response = ChangePasswordResponse.success(5);

        assertEquals(
                5,

                response.revokedSessions()
        );
    }

    @Test
    void shouldRejectZeroRevokedSessions() {

        assertThrows(
                IllegalArgumentException.class,

                () -> ChangePasswordResponse.success(0)
        );
    }

    @Test
    void shouldRejectNegativeRevokedSessions() {

        assertThrows(
                IllegalArgumentException.class,

                () -> ChangePasswordResponse.success(-1)
        );
    }

    @Test
    void shouldRejectUnchangedPasswordResponse() {

        assertThrows(
                IllegalArgumentException.class,

                () -> new ChangePasswordResponse(
                        false,

                        1,

                        true
                )
        );
    }

    @Test
    void shouldRequireReauthentication() {

        assertThrows(
                IllegalArgumentException.class,

                () -> new ChangePasswordResponse(
                        true,

                        1,

                        false
                )
        );
    }
}
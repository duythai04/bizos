package com.bizos.architecture;

import com.bizos.ServerApplication;
import org.junit.jupiter.api.Test;
import org.springframework.modulith.core.ApplicationModules;

class ArchitectureTest {

    private final ApplicationModules modules =
            ApplicationModules.of(ServerApplication.class);

    @Test
    void shouldVerifyModuleArchitecture() {
        modules.verify();
    }

    @Test
    void shouldDisplayApplicationModules() {
        modules.forEach(System.out::println);
    }
}
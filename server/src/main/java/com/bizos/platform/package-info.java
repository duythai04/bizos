@ApplicationModule(
    displayName = "Platform",
    allowedDependencies = {
        "core",
        "shared::response",
        "shared::exception"
    }
)
package com.bizos.platform;

import org.springframework.modulith.ApplicationModule;
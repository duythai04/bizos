@ApplicationModule(
    displayName = "Core",
    allowedDependencies = {
        "shared::response",
        "shared::exception"
    }
)
package com.bizos.core;

import org.springframework.modulith.ApplicationModule;
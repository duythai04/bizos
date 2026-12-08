@ApplicationModule(
    displayName = "Coffee",
    allowedDependencies = {
        "core",
        "shared::response",
        "shared::exception"
    }
)
package com.bizos.coffee;

import org.springframework.modulith.ApplicationModule;
@ApplicationModule(
        displayName = "Product",
        allowedDependencies = {
                "core.tenant",
                "shared::exception",
                "shared::response"
        }
)
package com.bizos.platform;

import org.springframework.modulith.ApplicationModule;
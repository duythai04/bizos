@ApplicationModule(
        displayName = "Product",
        allowedDependencies = {
                "core.tenant",
                "shared::exception",
                "shared::response"
        }
)
package com.bizos.core.product;

import org.springframework.modulith.ApplicationModule;
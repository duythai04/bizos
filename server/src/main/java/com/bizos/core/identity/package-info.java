@org.springframework.modulith.ApplicationModule(
        displayName = "Identity",
        allowedDependencies = {
                "shared::response",
                "shared::exception"
        }
)
package com.bizos.core.identity;
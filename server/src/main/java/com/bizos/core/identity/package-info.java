@org.springframework.modulith.ApplicationModule(
        displayName = "Identity",
        allowedDependencies = {
                "shared::response",
                "shared::exception",
                "shared::ratelimit"
        }
)
package com.bizos.core.identity;
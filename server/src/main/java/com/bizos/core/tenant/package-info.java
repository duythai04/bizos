@org.springframework.modulith.ApplicationModule(
        displayName = "Tenant",
        allowedDependencies = {
                "core.identity",
                "shared::response",
                "shared::exception"
        }
)
package com.bizos.core.tenant;
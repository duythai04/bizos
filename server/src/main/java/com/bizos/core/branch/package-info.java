@org.springframework.modulith.ApplicationModule(
        displayName = "Branch",
        allowedDependencies = {
                "core.tenant",
                "shared::exception",
                "shared::response"
        }
)
package com.bizos.core.branch;
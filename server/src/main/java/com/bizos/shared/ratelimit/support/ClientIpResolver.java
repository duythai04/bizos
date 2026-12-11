package com.bizos.shared.ratelimit.support;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.stereotype.Component;

@Component
public class ClientIpResolver {

    public String resolve(HttpServletRequest request) {
        String remoteAddress = request.getRemoteAddr();

        if (remoteAddress == null
                || remoteAddress.isBlank()) {
            return "unknown";
        }

        if ("0:0:0:0:0:0:0:1".equals(remoteAddress)
                || "::1".equals(remoteAddress)) {
            return "127.0.0.1";
        }

        return remoteAddress;
    }
}
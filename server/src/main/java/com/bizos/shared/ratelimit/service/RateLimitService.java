package com.bizos.shared.ratelimit.service;

import com.bizos.shared.ratelimit.model.RateLimitRequest;
import com.bizos.shared.ratelimit.model.RateLimitResult;

import java.util.List;

public interface RateLimitService {

    RateLimitResult acquire(List<RateLimitRequest> requests);

    default RateLimitResult acquire(RateLimitRequest request) {
        return acquire(List.of(request));
    }
}
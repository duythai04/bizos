package com.bizos.platform.health;

import com.bizos.shared.response.ApiResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/health")
public class HealthController {

    @GetMapping
    public ApiResponse<HealthResponse> health() {
        HealthResponse response = new HealthResponse(
                "BizOS",
                "UP"
        );

        return ApiResponse.success(
                "BizOS Platform is running successfully",
                response
        );
    }
}
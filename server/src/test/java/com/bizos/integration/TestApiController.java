package com.bizos.integration;

import com.bizos.shared.exception.BusinessException;
import com.bizos.shared.exception.ErrorCode;
import com.bizos.shared.response.ApiResponse;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;

@RestController
@RequestMapping("/api/test")
public class TestApiController {

    @GetMapping("/success")
    public ApiResponse<String> success() {
        return ApiResponse.success("BizOS");
    }

    @PostMapping(
            value = "/products",
            consumes = MediaType.APPLICATION_JSON_VALUE
    )
    public ResponseEntity<ApiResponse<ProductRequest>> createProduct(
            @Valid @RequestBody ProductRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.created(request));
    }

    @GetMapping("/products/{id}")
    public ApiResponse<Long> getProduct(
            @PathVariable("id") Long id
    ) {
        return ApiResponse.success(id);
    }

    @GetMapping("/search")
    public ApiResponse<String> search(
            @RequestParam("keyword") String keyword
    ) {
        return ApiResponse.success(keyword);
    }

    @GetMapping("/not-found")
    public ApiResponse<Void> notFound() {
        throw new BusinessException(
                ErrorCode.RESOURCE_NOT_FOUND,
                "Product not found"
        );
    }

    @GetMapping("/conflict")
    public ApiResponse<Void> conflict() {
        throw new BusinessException(
                ErrorCode.CONFLICT,
                "Order already paid"
        );
    }

    @GetMapping("/internal-error")
    public ApiResponse<Void> internalError() {
        throw new RuntimeException(
                "Sensitive internal information"
        );
    }

    public record ProductRequest(

            @NotBlank(message = "Product name is required")
            String name,

            @NotNull(message = "Price is required")
            @Positive(message = "Price must be greater than zero")
            BigDecimal price

    ) {
    }
}
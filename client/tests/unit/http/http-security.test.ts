import {
  describe,
  expect,
  it,
} from "vitest";

import {
  validateApiEndpoint,
  validateApiBaseUrl,
} from "../../../src/lib/http/http-security";

describe("http endpoint security", () => {
  it.each([
    "/auth/login",
    "/auth/register",
    "/auth/refresh",
    "/users/me",
    "/coffee/products",
  ])("should accept endpoint %s", (endpoint) => {
    expect(
      validateApiEndpoint(endpoint),
    ).toBe(endpoint);
  });

  it.each([
    "",
    "auth/login",
    "https://external.example/login",
    "//external.example/login",
    "/auth\\login",
    "/auth/../admin",
    "/auth/./login",
    "/auth/%2e%2e/admin",
    "/auth/%2fadmin",
    "/auth/%5cadmin",
    "/auth/%252e%252e/admin",
    "/auth/%00login",
    "/auth/%invalid",
    "/auth/login?email=test",
    "/auth/login#token",
    " /auth/login",
    "/auth/login ",
    "/auth/\nlogin",
  ])("should reject endpoint %s", (endpoint) => {
    expect(() =>
      validateApiEndpoint(endpoint),
    ).toThrow("Invalid API request URL");
  });
});

describe("http base url security", () => {
  it("should accept api base url", () => {
    expect(
      validateApiBaseUrl("/api/v1"),
    ).toBe("/api/v1");
  });

  it("should normalize trailing slash", () => {
    expect(
      validateApiBaseUrl("/api/v1/"),
    ).toBe("/api/v1");
  });

  it.each([
    "",
    "/api/v2",
    "/admin",
    "//external.example/api/v1",
    "https://external.example/api/v1",
  ])("should reject base url %s", (baseUrl) => {
    expect(() =>
      validateApiBaseUrl(baseUrl),
    ).toThrow("Invalid API base URL");
  });
});
import { describe, expect, it } from "vitest";

import { parseCsrfToken } from "../../../../src/lib/http/csrf/csrf.schema";

describe("csrf response schema", () => {
  it("should accept valid csrf response", () => {
    const token = parseCsrfToken({
      headerName: "X-XSRF-TOKEN",
      token: "12345678-1234-1234-1234-123456789012",
    });

    expect(token.headerName).toBe("X-XSRF-TOKEN");
    expect(token.token).toHaveLength(36);
  });

  it("should freeze parsed csrf token", () => {
    const token = parseCsrfToken({
      headerName: "X-XSRF-TOKEN",
      token: "valid-token",
    });

    expect(Object.isFrozen(token)).toBe(true);
  });

  it.each([
    null,
    undefined,
    {},
    [],
    {
      headerName: "Authorization",
      token: "valid-token",
    },
    {
      headerName: "X-XSRF-TOKEN",
      token: "",
    },
    {
      headerName: "X-XSRF-TOKEN",
      token: "invalid token",
    },
    {
      headerName: "X-XSRF-TOKEN",
      token: "invalid\nvalue",
    },
    {
      headerName: "X-XSRF-TOKEN",
      token: 123,
    },
    {
      headerName: "X-XSRF-TOKEN",
      token: "a".repeat(513),
    },
  ])("should reject malformed csrf response", (value) => {
    expect(() => parseCsrfToken(value)).toThrow("Invalid CSRF token response");
  });
});

import { describe, expect, it } from "vitest";

import {
  createLoginRedirectState,
  readLoginRedirectState,
  resolveSafeReturnPath,
} from "../../../src/routes/guards/auth-redirect";

import { paths } from "../../../src/routes/paths";

describe("tenant routing", () => {
  it("should allow tenant selection return path", () => {
    expect(resolveSafeReturnPath(paths.tenant.root)).toBe(paths.tenant.root);
  });

  it("should preserve tenant selection after login", () => {
    const state = createLoginRedirectState(paths.tenant.root);

    expect(state).toEqual({
      returnTo: paths.tenant.root,
    });

    expect(readLoginRedirectState(state)).toBe(paths.tenant.root);
  });

  it("should reject unsafe tenant return path", () => {
    expect(resolveSafeReturnPath("//example.com/tenants")).toBe(
      paths.coffee.dashboard,
    );

    expect(resolveSafeReturnPath("/tenants/../admin")).toBe(
      paths.coffee.dashboard,
    );
  });

  it("should preserve valid tenant overview return path", () => {
    const tenantId = "11111111-1111-4111-8111-111111111111";

    const overview = paths.tenant.overview(tenantId);

    expect(resolveSafeReturnPath(overview)).toBe(overview);
  });

  it("should normalize tenant root to overview", () => {
    const tenantId = "11111111-1111-4111-8111-111111111111";

    expect(resolveSafeReturnPath(paths.tenant.detail(tenantId))).toBe(
      paths.tenant.overview(tenantId),
    );
  });

  it("should reject malformed tenant return path", () => {
    expect(resolveSafeReturnPath("/tenants/invalid-id/overview")).toBe(
      paths.coffee.dashboard,
    );
  });

  it("should reject unsupported tenant subpaths", () => {
    const tenantId = "11111111-1111-4111-8111-111111111111";

    expect(resolveSafeReturnPath(`/tenants/${tenantId}/../admin`)).toBe(
      paths.coffee.dashboard,
    );

    expect(
      resolveSafeReturnPath(
        `/tenants/${tenantId}/overview?next=https://example.com`,
      ),
    ).toBe(paths.coffee.dashboard);
  });
});

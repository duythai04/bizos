import { describe, expect, it } from "vitest";

import { ACCOUNT_NAVIGATION } from "../../../src/features/core/account/constants/account-navigation";

import { paths } from "../../../src/routes/paths";

import {
  createLoginRedirectState,
  readLoginRedirectState,
  resolveSafeReturnPath,
} from "../../../src/routes/guards/auth-redirect";

describe("account navigation", () => {
  it("should contain three navigation items", () => {
    expect(ACCOUNT_NAVIGATION).toHaveLength(3);
  });

  it("should contain profile navigation", () => {
    expect(ACCOUNT_NAVIGATION[0].path).toBe(paths.account.profile);
  });

  it("should contain security navigation", () => {
    expect(ACCOUNT_NAVIGATION[1].path).toBe(paths.account.security);
  });

  it("should contain sessions navigation", () => {
    expect(ACCOUNT_NAVIGATION[2].path).toBe(paths.account.sessions);
  });

  it("should contain unique navigation ids", () => {
    const ids = ACCOUNT_NAVIGATION.map((item) => item.id);

    expect(new Set(ids).size).toBe(ids.length);
  });

  it("should contain unique navigation paths", () => {
    const routes = ACCOUNT_NAVIGATION.map((item) => item.path);

    expect(new Set(routes).size).toBe(routes.length);
  });

  it.each([
    paths.account.profile,
    paths.account.security,
    paths.account.sessions,
  ])("should allow account return path %s", (route) => {
    expect(resolveSafeReturnPath(route)).toBe(route);
  });

  it("should redirect account root to profile", () => {
    expect(resolveSafeReturnPath(paths.account.root)).toBe(
      paths.account.profile,
    );
  });

  it("should create profile login redirect state", () => {
    expect(createLoginRedirectState(paths.account.profile)).toEqual({
      returnTo: paths.account.profile,
    });
  });

  it("should read security login redirect state", () => {
    expect(
      readLoginRedirectState({
        returnTo: paths.account.security,
      }),
    ).toBe(paths.account.security);
  });

  it.each([
    "https://example.com/account",
    "//example.com",
    "/account/unknown",
    "/account/../admin",
    "/admin",
  ])("should reject invalid return path %s", (route) => {
    expect(resolveSafeReturnPath(route)).toBe(paths.coffee.dashboard);
  });
});

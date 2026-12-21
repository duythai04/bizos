import { describe, expect, it } from "vitest";

import {
  createLoginRedirectState,
  readLoginRedirectState,
} from "../../../src/routes/guards/auth-redirect";

import { paths } from "../../../src/routes/paths";

describe("authentication redirect", () => {
  it("should preserve dashboard destination", () => {
    expect(createLoginRedirectState(paths.coffee.dashboard)).toEqual({
      returnTo: paths.coffee.dashboard,
    });
  });

  it("should normalize coffee root", () => {
    expect(createLoginRedirectState(paths.coffee.root)).toEqual({
      returnTo: paths.coffee.dashboard,
    });
  });

  it("should reject unsupported pathname", () => {
    expect(createLoginRedirectState(paths.admin.root)).toEqual({
      returnTo: paths.coffee.dashboard,
    });
  });

  it("should restore valid login destination", () => {
    expect(
      readLoginRedirectState({
        returnTo: paths.coffee.dashboard,
      }),
    ).toBe(paths.coffee.dashboard);
  });

  it.each([
    { state: undefined },
    { state: null },
    { state: {} },
    {
      state: {
        returnTo: "https://example.com",
      },
    },
    {
      state: {
        returnTo: "//example.com",
      },
    },
    {
      state: {
        returnTo: "/auth/login",
      },
    },
    {
      state: {
        returnTo: "/admin",
      },
    },
    {
      state: {
        returnTo: "/coffee/dashboard?redirect=external",
      },
    },
    {
      state: {
        returnTo: "/coffee/dashboard#token=test",
      },
    },
  ])("should use fallback for invalid redirect state", ({ state }) => {
    expect(readLoginRedirectState(state)).toBe(paths.coffee.dashboard);
  });
});

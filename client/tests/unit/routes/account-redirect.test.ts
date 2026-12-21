import { describe, expect, it } from "vitest";

import { paths } from "../../../src/routes/paths";

import {
  resolveSafeReturnPath,
  createLoginRedirectState,
  readLoginRedirectState,
} from "../../../src/routes/guards/auth-redirect";

describe("account authentication redirect", () => {
  it("should allow account sessions route", () => {
    expect(resolveSafeReturnPath(paths.account.sessions)).toBe(
      paths.account.sessions,
    );
  });

  it("should normalize account root", () => {
    expect(resolveSafeReturnPath(paths.account.root)).toBe(
      paths.account.sessions,
    );
  });

  it("should preserve account login redirect state", () => {
    const state = createLoginRedirectState(paths.account.sessions);

    expect(state).toEqual({
      returnTo: paths.account.sessions,
    });

    expect(readLoginRedirectState(state)).toBe(paths.account.sessions);
  });

  it("should reject unapproved account subroutes", () => {
    expect(resolveSafeReturnPath("/account/unknown")).toBe(
      paths.coffee.dashboard,
    );
  });
});

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createAuthStore } from "../../../../src/features/core/auth/stores/auth.store";

import { loginFixture } from "../fixtures/user-profile.fixture";

describe("authentication profile synchronization", () => {
  let store: ReturnType<typeof createAuthStore>;

  const updatedName = "Nguyễn Văn BizOS";

  const update = {
    userPublicId: loginFixture.user.publicId,

    sessionPublicId: loginFixture.session.publicId,

    fullName: updatedName,
  };

  beforeEach(() => {
    vi.useFakeTimers();

    store = createAuthStore();

    store.setAuthenticated(loginFixture);
  });

  afterEach(() => {
    store.clearSession();

    vi.useRealTimers();
  });

  it("should synchronize authenticated user full name", () => {
    expect(store.updateAuthenticatedUser(update)).toBe(true);

    expect(store.getSession()?.response.user.fullName).toBe(updatedName);
  });

  it("should preserve access token", () => {
    const token = store.getAccessToken();

    store.updateAuthenticatedUser(update);

    expect(store.getAccessToken()).toBe(token);
  });

  it("should preserve session information", () => {
    store.updateAuthenticatedUser(update);

    expect(store.getSession()?.response.session).toEqual(loginFixture.session);
  });

  it("should preserve protected user information", () => {
    store.updateAuthenticatedUser(update);

    expect(store.getSession()?.response.user).toEqual({
      ...loginFixture.user,

      fullName: updatedName,
    });
  });

  it("should preserve access token expiration", () => {
    const expiresAt = store.getSession()?.accessTokenExpiresAt;

    vi.advanceTimersByTime(10_000);

    store.updateAuthenticatedUser(update);

    expect(store.getSession()?.accessTokenExpiresAt).toBe(expiresAt);
  });

  it("should expire at the original deadline", () => {
    const lifetimeMs = loginFixture.expiresIn * 1000;

    vi.advanceTimersByTime(10_000);

    store.updateAuthenticatedUser(update);

    vi.advanceTimersByTime(lifetimeMs - 10_000);

    expect(store.getState().status).toBe("anonymous");

    expect(store.getAccessToken()).toBeNull();
  });

  it("should reject another user", () => {
    expect(
      store.updateAuthenticatedUser({
        ...update,

        userPublicId: "another-user",
      }),
    ).toBe(false);

    expect(store.getSession()?.response.user.fullName).toBe(
      loginFixture.user.fullName,
    );
  });

  it("should reject another session", () => {
    expect(
      store.updateAuthenticatedUser({
        ...update,

        sessionPublicId: "another-session",
      }),
    ).toBe(false);
  });

  it("should reject an empty full name", () => {
    expect(
      store.updateAuthenticatedUser({
        ...update,

        fullName: "   ",
      }),
    ).toBe(false);
  });

  it("should reject an anonymous state", () => {
    store.clearSession();

    expect(store.updateAuthenticatedUser(update)).toBe(false);
  });

  it("should reject a logging out state", () => {
    store.beginLogout();

    expect(store.updateAuthenticatedUser(update)).toBe(false);
  });

  it("should not publish an unchanged full name", () => {
    const listener = vi.fn();

    const unsubscribe = store.subscribe(listener);

    expect(
      store.updateAuthenticatedUser({
        ...update,

        fullName: loginFixture.user.fullName,
      }),
    ).toBe(true);

    expect(listener).not.toHaveBeenCalled();

    unsubscribe();
  });

  it("should preserve refreshing attempt identity", () => {
    const attempt = store.beginRefresh();

    expect(attempt).not.toBeNull();

    expect(store.updateAuthenticatedUser(update)).toBe(true);

    expect(store.getState()).toBe(attempt);
  });

  it("should synchronize profile after successful refresh", () => {
    const attempt = store.beginRefresh()!;

    store.updateAuthenticatedUser(update);

    expect(
      store.completeRefresh(attempt, {
        accessToken: "new.access.token",

        tokenType: "Bearer",

        expiresIn: 900,
      }),
    ).toBe(true);

    expect(store.getSession()?.response.user.fullName).toBe(updatedName);

    expect(store.getAccessToken()).toBe("new.access.token");
  });

  it("should synchronize profile after temporary refresh failure", () => {
    const expiresAt = store.getSession()?.accessTokenExpiresAt;

    const attempt = store.beginRefresh()!;

    store.updateAuthenticatedUser(update);

    expect(store.failRefresh(attempt, "temporary")).toBe(true);

    expect(store.getSession()?.response.user.fullName).toBe(updatedName);

    expect(store.getSession()?.accessTokenExpiresAt).toBe(expiresAt);
  });

  it("should discard pending profile after invalid session", () => {
    const attempt = store.beginRefresh()!;

    store.updateAuthenticatedUser(update);

    store.failRefresh(attempt, "invalid-session");

    expect(store.getSession()).toBeNull();

    store.setAuthenticated(loginFixture);

    expect(store.getSession()?.response.user.fullName).toBe(
      loginFixture.user.fullName,
    );
  });

  it("should not transfer pending profile to a new login", () => {
    const attempt = store.beginRefresh()!;

    store.updateAuthenticatedUser(update);

    store.clearSession();

    store.setAuthenticated(loginFixture);

    expect(
      store.completeRefresh(attempt, {
        accessToken: "stale.access.token",

        tokenType: "Bearer",

        expiresIn: 900,
      }),
    ).toBe(false);

    expect(store.getSession()?.response.user.fullName).toBe(
      loginFixture.user.fullName,
    );
  });
});

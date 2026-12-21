// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";

import { authStore } from "../../../../../src/features/core/auth/stores/auth.store";

import { VerifiedSessionList } from "../../../../../src/features/core/auth/sessions/components/VerifiedSessionList";

import type { AuthLoginResponse } from "../../../../../src/features/core/auth/types/auth-state.types";

import type {
  ManagedSession,
  SessionListSnapshot,
} from "../../../../../src/features/core/auth/sessions/types/session-management.types";

const userId = "11111111-1111-4111-8111-111111111111";

const currentId = "22222222-2222-4222-8222-222222222222";

const otherId = "33333333-3333-4333-8333-333333333333";

const loginResponse: AuthLoginResponse = {
  accessToken: "header.payload.signature",

  tokenType: "Bearer",

  expiresIn: 900,

  user: {
    publicId: userId,

    fullName: "BizOS Test User",

    email: "login.test@bizos.local",

    avatarUrl: null,

    status: "ACTIVE",

    emailVerified: true,
  },

  session: {
    publicId: currentId,

    expiresAt: "2030-01-01T00:00:00Z",
  },
};

const currentSession: ManagedSession = {
  publicId: currentId,

  ipAddress: "127.0.0.1",

  userAgent: "Firefox Linux",

  status: "ACTIVE",

  current: true,

  createdAt: "2026-12-21T06:00:00Z",

  lastActivityAt: "2026-12-21T06:30:00Z",

  expiresAt: "2030-01-01T00:00:00Z",
};

const otherSession: ManagedSession = {
  ...currentSession,

  publicId: otherId,

  userAgent: "Chrome Windows",

  current: false,
};

const snapshot: SessionListSnapshot = {
  identity: {
    userPublicId: userId,

    sessionPublicId: currentId,
  },

  sessions: [currentSession, otherSession],
};

beforeEach(() => {
  authStore.setAuthenticated(loginResponse);
});

afterEach(() => {
  cleanup();

  authStore.clearSession();
});

describe("VerifiedSessionList", () => {
  it("should render verified sessions", () => {
    render(
      <VerifiedSessionList
        snapshot={snapshot}
        onRevoke={vi.fn()}
        onRetry={vi.fn()}
      />,
    );

    expect(screen.getAllByRole("article")).toHaveLength(2);

    expect(screen.getByText("Phiên hiện tại")).toBeTruthy();
  });

  it("should allow another session revocation", () => {
    const onRevoke = vi.fn();

    render(
      <VerifiedSessionList
        snapshot={snapshot}
        onRevoke={onRevoke}
        onRetry={vi.fn()}
      />,
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: "Đăng xuất thiết bị",
      }),
    );

    expect(onRevoke).toHaveBeenCalledWith(otherId);
  });

  it("should reject snapshot from another account", () => {
    render(
      <VerifiedSessionList
        snapshot={{
          ...snapshot,

          identity: {
            ...snapshot.identity,

            userPublicId: otherId,
          },
        }}
        onRevoke={vi.fn()}
        onRetry={vi.fn()}
      />,
    );

    expect(screen.getByRole("alert")).toBeTruthy();

    expect(screen.queryAllByRole("article")).toHaveLength(0);
  });

  it("should reject inconsistent current session", () => {
    render(
      <VerifiedSessionList
        snapshot={{
          ...snapshot,

          sessions: [otherSession],
        }}
        onRevoke={vi.fn()}
        onRetry={vi.fn()}
      />,
    );

    expect(screen.getByRole("alert").textContent).toContain(
      "Không thể xác minh phiên hiện tại",
    );

    expect(
      screen.queryByRole("button", {
        name: "Đăng xuất thiết bị",
      }),
    ).toBeNull();
  });

  it("should hide sessions after logout", () => {
    render(
      <VerifiedSessionList
        snapshot={snapshot}
        onRevoke={vi.fn()}
        onRetry={vi.fn()}
      />,
    );

    act(() => {
      authStore.clearSession("logout");
    });

    expect(screen.queryAllByRole("article")).toHaveLength(0);

    expect(screen.queryByText("Phiên hiện tại")).toBeNull();
  });

  it("should disable revoke while refreshing", () => {
    authStore.beginRefresh();

    render(
      <VerifiedSessionList
        snapshot={snapshot}
        onRevoke={vi.fn()}
        onRetry={vi.fn()}
      />,
    );

    const button = screen.getByRole("button", {
      name: "Đăng xuất thiết bị",
    });

    expect(button.hasAttribute("disabled")).toBe(true);

    expect(screen.getByText("Phiên hiện tại")).toBeTruthy();
  });

  it("should hide stale snapshot after session changes", () => {
    render(
      <VerifiedSessionList
        snapshot={snapshot}
        onRevoke={vi.fn()}
        onRetry={vi.fn()}
      />,
    );

    act(() => {
      authStore.setAuthenticated({
        ...loginResponse,

        session: {
          ...loginResponse.session,

          publicId: otherId,
        },
      });
    });

    expect(screen.getByRole("alert").textContent).toContain(
      "Phiên đăng nhập đã thay đổi",
    );

    expect(screen.queryAllByRole("article")).toHaveLength(0);
  });

  it("should request reload when snapshot is invalid", () => {
    const onRetry = vi.fn();

    render(
      <VerifiedSessionList
        snapshot={{
          ...snapshot,

          sessions: [],
        }}
        onRevoke={vi.fn()}
        onRetry={onRetry}
      />,
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: "Thử lại",
      }),
    );

    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

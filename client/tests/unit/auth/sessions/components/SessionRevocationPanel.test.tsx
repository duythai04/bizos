// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";

import { authStore } from "../../../../../src/features/core/auth/stores/auth.store";

import { SessionRevocationPanel } from "../../../../../src/features/core/auth/sessions/components/SessionRevocationPanel";

import type { AuthLoginResponse } from "../../../../../src/features/core/auth/types/auth-state.types";

import type {
  SessionListSnapshot,
  SessionListResult,
  SessionRevocationResult,
} from "../../../../../src/features/core/auth/sessions/types/session-management.types";

import type { sessionManagementService } from "../../../../../src/features/core/auth/sessions/services/session-management.service";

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

const snapshot: SessionListSnapshot = {
  identity: {
    userPublicId: userId,

    sessionPublicId: currentId,
  },

  sessions: [
    {
      publicId: currentId,

      ipAddress: "127.0.0.1",

      userAgent: "Firefox Linux",

      status: "ACTIVE",

      current: true,

      createdAt: "2026-12-21T06:00:00Z",

      lastActivityAt: "2026-12-21T06:30:00Z",

      expiresAt: "2030-01-01T00:00:00Z",
    },

    {
      publicId: otherId,

      ipAddress: "127.0.0.1",

      userAgent: "Chrome Windows",

      status: "ACTIVE",

      current: false,

      createdAt: "2026-12-21T06:00:00Z",

      lastActivityAt: "2026-12-21T06:30:00Z",

      expiresAt: "2030-01-01T00:00:00Z",
    },
  ],
};

const listSuccess: SessionListResult = {
  status: "success",

  data: snapshot,
};

const revokeSuccess: SessionRevocationResult = {
  status: "success",

  data: {
    publicId: otherId,

    revoked: true,

    current: false,
  },
};

function createMockService() {
  return {
    loadSessions: vi
      .fn<typeof sessionManagementService.loadSessions>()
      .mockResolvedValue(listSuccess),

    revokeSession: vi
      .fn<typeof sessionManagementService.revokeSession>()
      .mockResolvedValue(revokeSuccess),

    isPending: vi.fn(() => false),
  };
}

function deferred<T>() {
  let resolve!: (value: T) => void;

  const promise = new Promise<T>((complete) => {
    resolve = complete;
  });

  return {
    promise,

    resolve,
  };
}

let service: ReturnType<typeof createMockService>;

beforeEach(() => {
  authStore.setAuthenticated(loginResponse);

  service = createMockService();
});

afterEach(() => {
  cleanup();

  authStore.clearSession();
});

async function openDialog() {
  const button = await screen.findByRole(
    "button",

    {
      name: "Đăng xuất thiết bị",
    },
  );

  fireEvent.click(button);

  return screen.findByRole("alertdialog");
}

describe("session revocation integration", () => {
  it("should require confirmation before revocation", async () => {
    render(<SessionRevocationPanel service={service} />);

    await openDialog();

    expect(screen.getByRole("alertdialog")).toBeTruthy();

    expect(service.revokeSession).not.toHaveBeenCalled();
  });

  it("should cancel without revoking session", async () => {
    render(<SessionRevocationPanel service={service} />);

    await openDialog();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Hủy",
      }),
    );

    await waitFor(() => {
      expect(screen.queryByRole("alertdialog")).toBeNull();
    });

    expect(service.revokeSession).not.toHaveBeenCalled();
  });

  it("should revoke session and reload list", async () => {
    service.loadSessions
      .mockResolvedValueOnce(listSuccess)
      .mockResolvedValueOnce({
        status: "success",

        data: {
          ...snapshot,

          sessions: snapshot.sessions.filter(
            (session) => session.publicId !== otherId,
          ),
        },
      });

    render(<SessionRevocationPanel service={service} />);

    await openDialog();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Xác nhận đăng xuất",
      }),
    );

    await screen.findByText("Đã đăng xuất thiết bị thành công.");

    await waitFor(() => {
      expect(screen.getAllByRole("article")).toHaveLength(1);
    });

    expect(service.revokeSession).toHaveBeenCalledTimes(1);

    expect(service.loadSessions).toHaveBeenCalledTimes(2);

    expect(authStore.getState().status).toBe("authenticated");
  });

  it("should prevent duplicate confirmation", async () => {
    const request = deferred<SessionRevocationResult>();

    service.revokeSession.mockReturnValueOnce(request.promise);

    render(<SessionRevocationPanel service={service} />);

    await openDialog();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Xác nhận đăng xuất",
      }),
    );

    const pendingButton = screen.getAllByRole(
      "button",

      {
        name: "Đang đăng xuất...",
      },
    );

    expect(
      pendingButton.every((button) => button.hasAttribute("disabled")),
    ).toBe(true);

    expect(
      screen
        .getByRole("button", {
          name: "Hủy",
        })
        .hasAttribute("disabled"),
    ).toBe(true);

    await act(async () => {
      request.resolve(revokeSuccess);
    });

    expect(service.revokeSession).toHaveBeenCalledTimes(1);
  });

  it("should preserve dialog on confirmed API failure", async () => {
    service.revokeSession.mockResolvedValueOnce({
      status: "failed",

      error: {
        reason: "forbidden",

        message: "Bạn không có quyền thực hiện thao tác này.",

        retryAfterSeconds: null,
      },
    });

    render(<SessionRevocationPanel service={service} />);

    await openDialog();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Xác nhận đăng xuất",
      }),
    );

    await screen.findByRole("alert");

    expect(screen.getByRole("alertdialog")).toBeTruthy();

    expect(screen.getByRole("alert").textContent).toContain(
      "Bạn không có quyền",
    );

    expect(service.loadSessions).toHaveBeenCalledTimes(1);
  });

  it("should reload after uncertain revocation", async () => {
    service.revokeSession.mockResolvedValueOnce({
      status: "failed",

      error: {
        reason: "uncertain",

        message: "Chưa thể xác nhận kết quả thao tác.",

        retryAfterSeconds: null,
      },
    });

    render(<SessionRevocationPanel service={service} />);

    await openDialog();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Xác nhận đăng xuất",
      }),
    );

    await screen.findByText(
      "Chưa thể xác nhận trạng thái phiên. Danh sách cần được tải lại.",
    );

    await waitFor(() => {
      expect(service.loadSessions).toHaveBeenCalledTimes(2);
    });

    expect(service.revokeSession).toHaveBeenCalledTimes(1);
  });

  it("should disable confirmation during token refresh", async () => {
    render(<SessionRevocationPanel service={service} />);

    await openDialog();

    act(() => {
      authStore.beginRefresh();
    });

    const confirmButton = screen.getByRole("button", {
      name: "Xác nhận đăng xuất",
    });

    expect(confirmButton.hasAttribute("disabled")).toBe(true);

    fireEvent.click(confirmButton);

    expect(service.revokeSession).not.toHaveBeenCalled();
  });

  it("should hide dialog after logout", async () => {
    const request = deferred<SessionRevocationResult>();

    service.revokeSession.mockReturnValueOnce(request.promise);

    render(<SessionRevocationPanel service={service} />);

    await openDialog();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Xác nhận đăng xuất",
      }),
    );

    act(() => {
      authStore.clearSession("logout");
    });

    await act(async () => {
      request.resolve(revokeSuccess);
    });

    expect(screen.queryByRole("alertdialog")).toBeNull();

    expect(service.loadSessions).toHaveBeenCalledTimes(1);

    expect(authStore.getState().status).toBe("anonymous");
  });

  it("should show reload failure after successful revocation", async () => {
    service.loadSessions
      .mockResolvedValueOnce(listSuccess)
      .mockResolvedValueOnce({
        status: "failed",

        error: {
          reason: "network",

          message: "Không thể kết nối đến BizOS.",

          retryAfterSeconds: null,
        },
      });

    render(<SessionRevocationPanel service={service} />);

    await openDialog();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Xác nhận đăng xuất",
      }),
    );

    await screen.findByText("Đã đăng xuất thiết bị thành công.");

    await screen.findByRole("alert");

    expect(
      screen.queryByRole("button", {
        name: "Đăng xuất thiết bị",
      }),
    ).toBeNull();

    expect(
      screen.getByRole("button", {
        name: "Thử lại",
      }),
    ).toBeTruthy();
  });
});

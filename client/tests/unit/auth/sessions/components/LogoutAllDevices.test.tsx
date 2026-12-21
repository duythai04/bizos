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

import { ApiError } from "../../../../../src/lib/http/api-error";

import { authStore } from "../../../../../src/features/core/auth/stores/auth.store";

import { createLogoutAllService } from "../../../../../src/features/core/auth/sessions/services/logout-all.service";

import { LogoutAllDevices } from "../../../../../src/features/core/auth/sessions/components/LogoutAllDevices";

import type { AuthLoginResponse } from "../../../../../src/features/core/auth/types/auth-state.types";

const loginResponse: AuthLoginResponse = {
  accessToken: "header.payload.signature",

  tokenType: "Bearer",

  expiresIn: 900,

  user: {
    publicId: "11111111-1111-4111-8111-111111111111",

    fullName: "BizOS Test User",

    email: "login.test@bizos.local",

    avatarUrl: null,

    status: "ACTIVE",

    emailVerified: true,
  },

  session: {
    publicId: "22222222-2222-4222-8222-222222222222",

    expiresAt: "2030-01-01T00:00:00Z",
  },
};

function createContext() {
  const api = {
    logoutAll: vi.fn(async () => ({
      revokedSessions: 3,
    })),
  };

  const service = createLogoutAllService(
    authStore,

    api,
  );

  return {
    api,

    service,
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

let context: ReturnType<typeof createContext>;

beforeEach(() => {
  authStore.setAuthenticated(loginResponse);

  context = createContext();
});

afterEach(() => {
  cleanup();

  authStore.clearSession();
});

async function openDialog() {
  fireEvent.click(
    screen.getByRole("button", {
      name: "Đăng xuất tất cả thiết bị",
    }),
  );

  return screen.findByRole("alertdialog");
}

describe("LogoutAllDevices", () => {
  it("should require confirmation", async () => {
    render(<LogoutAllDevices service={context.service} />);

    await openDialog();

    expect(context.api.logoutAll).not.toHaveBeenCalled();
  });

  it("should cancel without network request", async () => {
    render(<LogoutAllDevices service={context.service} />);

    await openDialog();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Hủy",
      }),
    );

    await waitFor(() => {
      expect(screen.queryByRole("alertdialog")).toBeNull();
    });

    expect(context.api.logoutAll).not.toHaveBeenCalled();
  });

  it("should logout all and clear local session", async () => {
    render(<LogoutAllDevices service={context.service} />);

    await openDialog();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Xác nhận đăng xuất tất cả",
      }),
    );

    await waitFor(() => {
      expect(authStore.getState()).toEqual({
        status: "anonymous",

        session: null,

        reason: "logout-all",
      });
    });

    expect(context.api.logoutAll).toHaveBeenCalledTimes(1);
  });

  it("should disable confirmation while pending", async () => {
    const request = deferred<{
      revokedSessions: number;
    }>();

    context.api.logoutAll.mockReturnValueOnce(request.promise);

    render(<LogoutAllDevices service={context.service} />);

    await openDialog();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Xác nhận đăng xuất tất cả",
      }),
    );

    expect(
      screen
        .getByRole("button", {
          name: "Đang đăng xuất...",
        })
        .hasAttribute("disabled"),
    ).toBe(true);

    expect(
      screen
        .getByRole("button", {
          name: "Hủy",
        })
        .hasAttribute("disabled"),
    ).toBe(true);

    await act(async () => {
      request.resolve({
        revokedSessions: 3,
      });
    });

    expect(context.api.logoutAll).toHaveBeenCalledTimes(1);
  });

  it("should display logout all failure", async () => {
    context.api.logoutAll.mockRejectedValueOnce(
      new ApiError({
        kind: "http",

        status: 403,

        code: "ACCESS_DENIED",

        message: "Forbidden",
      }),
    );

    render(<LogoutAllDevices service={context.service} />);

    await openDialog();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Xác nhận đăng xuất tất cả",
      }),
    );

    await screen.findByRole("alert");

    expect(authStore.getState().status).toBe("authenticated");

    expect(screen.getByRole("alertdialog")).toBeTruthy();
  });

  it("should complete global logout after component unmount", async () => {
    const request = deferred<{
      revokedSessions: number;
    }>();

    context.api.logoutAll.mockReturnValueOnce(request.promise);

    const { unmount } = render(<LogoutAllDevices service={context.service} />);

    await openDialog();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Xác nhận đăng xuất tất cả",
      }),
    );

    unmount();

    await act(async () => {
      request.resolve({
        revokedSessions: 3,
      });
    });

    await waitFor(() => {
      expect(authStore.getState().status).toBe("anonymous");
    });
  });
});

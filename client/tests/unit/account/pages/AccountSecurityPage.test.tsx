// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  act,
  cleanup,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";

import { createMemoryRouter, RouterProvider } from "react-router-dom";

import { routes } from "../../../../src/routes/router";

import { paths } from "../../../../src/routes/paths";

import { authStore } from "../../../../src/features/core/auth/stores/auth.store";

import type {
  AuthLoginResponse,
  AuthAnonymousReason,
} from "../../../../src/features/core/auth/types/auth-state.types";

const loginResponse: AuthLoginResponse = {
  accessToken: "header.payload.signature",

  tokenType: "Bearer",

  expiresIn: 900,

  user: {
    publicId: "11111111-1111-4111-8111-111111111111",

    fullName: "BizOS Test Owner",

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

const newLoginResponse: AuthLoginResponse = {
  ...loginResponse,

  accessToken: "new.header.signature",

  session: {
    publicId: "33333333-3333-4333-8333-333333333333",

    expiresAt: "2030-01-02T00:00:00Z",
  },
};

const activeRouters: ReturnType<typeof createMemoryRouter>[] = [];

function renderRoute(pathname: string = paths.account.security) {
  const router = createMemoryRouter(routes, {
    initialEntries: [pathname],
  });

  activeRouters.push(router);

  render(<RouterProvider router={router} />);

  return router;
}

async function renderAuthenticatedSecurity() {
  authStore.setAuthenticated(loginResponse);

  const router = renderRoute();

  await screen.findByRole("heading", {
    name: "Bảo mật tài khoản",
  });

  return router;
}

describe("account security page integration", () => {
  beforeEach(() => {
    authStore.clearSession();

    vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  });

  afterEach(() => {
    cleanup();

    for (const router of activeRouters) {
      router.dispose();
    }

    activeRouters.length = 0;

    authStore.clearSession();

    vi.restoreAllMocks();
  });

  it("should render account security and change password form", async () => {
    const router = await renderAuthenticatedSecurity();

    expect(router.state.location.pathname).toBe(paths.account.security);

    expect(screen.getByText("Email đã được xác thực")).toBeTruthy();

    const passwordSection = screen.getByRole("region", {
      name: "Đổi mật khẩu tài khoản",
    });

    expect(
      within(passwordSection).getByLabelText(/^Mật khẩu hiện tại\s*\*?$/),
    ).toBeTruthy();

    expect(
      within(passwordSection).getByLabelText(/^Mật khẩu mới\s*\*?$/),
    ).toBeTruthy();

    expect(
      within(passwordSection).getByLabelText(/^Xác nhận mật khẩu mới\s*\*?$/),
    ).toBeTruthy();

    expect(
      within(passwordSection).getByRole("button", {
        name: "Đổi mật khẩu",
      }),
    ).toBeTruthy();

    expect(
      screen.getByRole("link", {
        name: "Quản lý phiên đăng nhập",
      }),
    ).toBeTruthy();

    expect(
      screen.queryByText("Chức năng đổi mật khẩu chưa được hỗ trợ."),
    ).toBeNull();
  });

  it("should protect account security route", async () => {
    const router = renderRoute();

    await screen.findByRole("heading", {
      name: /^Đăng nhập$/,
    });

    expect(router.state.location.pathname).toBe(paths.auth.login);

    expect(router.state.location.state).toEqual({
      returnTo: paths.account.security,
    });

    expect(
      screen.queryByRole("region", {
        name: "Đổi mật khẩu tài khoản",
      }),
    ).toBeNull();
  });

  const passwordChangeCases: Array<{
    reason: AuthAnonymousReason;
    message: string;
  }> = [
    {
      reason: "password-changed",

      message: "Đổi mật khẩu thành công",
    },

    {
      reason: "remote-password-changed",

      message: "Mật khẩu tài khoản đã thay đổi",
    },

    {
      reason: "password-change-uncertain",

      message: "Chưa thể xác nhận kết quả đổi mật khẩu",
    },
  ];

  it.each(passwordChangeCases)(
    "should redirect to login and display notice for $reason",

    async ({ reason, message }) => {
      const router = await renderAuthenticatedSecurity();

      act(() => {
        authStore.clearSession(reason);
      });

      await screen.findByRole("heading", {
        name: /^Đăng nhập$/,
      });
      expect(screen.getByText(message)).toBeTruthy();

      expect(router.state.location.pathname).toBe(paths.auth.login);

      expect(router.state.location.state).toEqual({
        returnTo: paths.account.security,
      });

      expect(authStore.getState().status).toBe("anonymous");

      expect(authStore.getAccessToken()).toBeNull();

      expect(
        screen.queryByRole("region", {
          name: "Đổi mật khẩu tài khoản",
        }),
      ).toBeNull();
    },
  );

  it("should not display password change notices after normal logout", async () => {
    const router = await renderAuthenticatedSecurity();

    act(() => {
      authStore.clearSession("logout");
    });

    await screen.findByRole("heading", {
      name: /^Đăng nhập$/,
    });

    expect(router.state.location.pathname).toBe(paths.auth.login);

    for (const { message } of passwordChangeCases) {
      expect(screen.queryByText(message)).toBeNull();
    }
  });

  it("should return to account security after reauthentication", async () => {
    const router = await renderAuthenticatedSecurity();

    act(() => {
      authStore.clearSession("password-changed");
    });

    await screen.findByText("Đổi mật khẩu thành công");

    expect(router.state.location.pathname).toBe(paths.auth.login);

    act(() => {
      authStore.setAuthenticated(newLoginResponse);
    });

    await screen.findByRole("heading", {
      name: "Bảo mật tài khoản",
    });

    expect(router.state.location.pathname).toBe(paths.account.security);

    expect(authStore.getState().status).toBe("authenticated");

    expect(authStore.getAccessToken()).toBe(newLoginResponse.accessToken);

    expect(authStore.getSession()?.response.session.publicId).toBe(
      newLoginResponse.session.publicId,
    );

    expect(screen.queryByText("Đổi mật khẩu thành công")).toBeNull();
  });

  it("should preserve security page during access token refresh", async () => {
    const router = await renderAuthenticatedSecurity();

    act(() => {
      authStore.beginRefresh();
    });

    await waitFor(() => {
      expect(authStore.getState().status).toBe("refreshing");

      expect(router.state.location.pathname).toBe(paths.account.security);

      expect(
        screen.getByRole("heading", {
          name: "Bảo mật tài khoản",
        }),
      ).toBeTruthy();

      expect(
        screen.getByRole("region", {
          name: "Đổi mật khẩu tài khoản",
        }),
      ).toBeTruthy();
    });
  });
});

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

import { createMemoryRouter, RouterProvider } from "react-router-dom";

import { routes } from "../../../../../src/routes/router";

import { paths } from "../../../../../src/routes/paths";

import { authStore } from "../../../../../src/features/core/auth/stores/auth.store";

import type { AuthLoginResponse } from "../../../../../src/features/core/auth/types/auth-state.types";

vi.mock(
  "../../../../../src/features/core/auth/sessions/components/SessionRevocationPanel",
  () => ({
    SessionRevocationPanel: () => <h2>Session revocation probe</h2>,
  }),
);

vi.mock(
  "../../../../../src/features/core/auth/sessions/components/LogoutAllDevices",
  () => ({
    LogoutAllDevices: () => <h2>Logout all probe</h2>,
  }),
);

vi.mock("../../../../../src/features/core/auth/pages/LoginPage", () => ({
  LoginPage: () => <h1>Login probe</h1>,
}));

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

const activeRouters: ReturnType<typeof createMemoryRouter>[] = [];

function renderRoute(pathname: string) {
  const router = createMemoryRouter(
    routes,

    {
      initialEntries: [pathname],
    },
  );

  activeRouters.push(router);

  render(<RouterProvider router={router} />);

  return router;
}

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

describe("session management page routing", () => {
  it("should render authenticated session management page", async () => {
    authStore.setAuthenticated(loginResponse);

    renderRoute(paths.account.sessions);

    await screen.findByRole("heading", {
      name: "Quản lý phiên đăng nhập",
    });

    expect(screen.getByText("BizOS Test User")).toBeTruthy();

    expect(screen.getByText("login.test@bizos.local")).toBeTruthy();

    expect(
      screen.getByRole("heading", {
        name: "Session revocation probe",
      }),
    ).toBeTruthy();

    expect(
      screen.getByRole("heading", {
        name: "Logout all probe",
      }),
    ).toBeTruthy();
  });

  it("should protect session management route", async () => {
    const router = renderRoute(paths.account.sessions);

    await screen.findByRole("heading", {
      name: "Login probe",
    });

    expect(router.state.location.pathname).toBe(paths.auth.login);

    expect(router.state.location.state).toEqual({
      returnTo: paths.account.sessions,
    });
  });

  it("should return to account sessions after login", async () => {
    const router = renderRoute(paths.account.sessions);

    await screen.findByRole("heading", {
      name: "Login probe",
    });

    act(() => {
      authStore.setAuthenticated(loginResponse);
    });

    await screen.findByRole("heading", {
      name: "Quản lý phiên đăng nhập",
    });

    expect(router.state.location.pathname).toBe(paths.account.sessions);
  });

  it("should redirect account root to sessions", async () => {
    authStore.setAuthenticated(loginResponse);

    const router = renderRoute(paths.account.root);

    await screen.findByRole("heading", {
      name: "Quản lý phiên đăng nhập",
    });

    expect(router.state.location.pathname).toBe(paths.account.sessions);
  });

  it("should redirect to login after logout", async () => {
    authStore.setAuthenticated(loginResponse);

    const router = renderRoute(paths.account.sessions);

    await screen.findByRole("heading", {
      name: "Quản lý phiên đăng nhập",
    });

    act(() => {
      authStore.clearSession("logout-all");
    });

    await screen.findByRole("heading", {
      name: "Login probe",
    });

    expect(router.state.location.pathname).toBe(paths.auth.login);
  });

  it("should navigate from dashboard to sessions", async () => {
    authStore.setAuthenticated(loginResponse);

    const router = renderRoute(paths.coffee.dashboard);

    const link = await screen.findByRole(
      "link",

      {
        name: "Quản lý phiên đăng nhập",
      },
    );

    fireEvent.click(link);

    await screen.findByRole("heading", {
      name: "Quản lý phiên đăng nhập",
    });

    expect(router.state.location.pathname).toBe(paths.account.sessions);
  });

  it("should navigate back to dashboard", async () => {
    authStore.setAuthenticated(loginResponse);

    const router = renderRoute(paths.account.sessions);

    const link = await screen.findByRole(
      "link",

      {
        name: "Quay lại Dashboard",
      },
    );

    fireEvent.click(link);

    await screen.findByRole("heading", {
      name: "BizCoffee Dashboard",
    });

    expect(router.state.location.pathname).toBe(paths.coffee.dashboard);
  });

  it("should preserve page during access token refresh", async () => {
    authStore.setAuthenticated(loginResponse);

    const router = renderRoute(paths.account.sessions);

    await screen.findByRole("heading", {
      name: "Quản lý phiên đăng nhập",
    });

    act(() => {
      authStore.beginRefresh();
    });

    await waitFor(() => {
      expect(router.state.location.pathname).toBe(paths.account.sessions);

      expect(
        screen.getByRole("heading", {
          name: "Quản lý phiên đăng nhập",
        }),
      ).toBeTruthy();
    });
  });
});

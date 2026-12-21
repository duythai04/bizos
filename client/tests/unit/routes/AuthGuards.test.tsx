// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";

import {
  MemoryRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";

import { paths } from "../../../src/routes/paths";

import { ProtectedRoute } from "../../../src/routes/guards/ProtectedRoute";

import { GuestRoute } from "../../../src/routes/guards/GuestRoute";

import { authStore } from "../../../src/features/core/auth/stores/auth.store";

import type { AuthLoginResponse } from "../../../src/features/core/auth/types/auth-state.types";

const bootstrapMock = vi.hoisted(() => vi.fn());

vi.mock(
  "../../../src/features/core/auth/services/auth-bootstrap.service",
  () => ({
    bootstrapAuth: bootstrapMock,
  }),
);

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

function LocationProbe() {
  const location = useLocation();

  const state = location.state as {
    returnTo?: unknown;
  } | null;

  return (
    <>
      <span data-testid="route-location">{location.pathname}</span>

      <span data-testid="return-to">
        {typeof state?.returnTo === "string" ? state.returnTo : ""}
      </span>
    </>
  );
}

function renderRoutes(pathname: string, state?: unknown) {
  return render(
    <MemoryRouter
      initialEntries={[
        {
          pathname,
          state,
        },
      ]}
    >
      <LocationProbe />

      <Routes>
        <Route element={<ProtectedRoute />}>
          <Route
            path={paths.coffee.dashboard}
            element={<h1>Dashboard probe</h1>}
          />

          <Route
            path={paths.coffee.root}
            element={<Navigate to={paths.coffee.dashboard} replace />}
          />
        </Route>

        <Route element={<GuestRoute />}>
          <Route path={paths.auth.login} element={<h1>Login probe</h1>} />

          <Route path={paths.auth.register} element={<h1>Register probe</h1>} />
        </Route>

        <Route
          path={paths.auth.resetPassword}
          element={<h1>Reset password probe</h1>}
        />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  authStore.clearSession();

  bootstrapMock.mockReset();

  bootstrapMock.mockResolvedValue("ignored");
});

afterEach(() => {
  cleanup();

  vi.restoreAllMocks();

  authStore.clearSession();
});

describe("authentication route guards", () => {
  it("should redirect anonymous user to login", async () => {
    renderRoutes(paths.coffee.dashboard);

    await screen.findByRole("heading", {
      name: "Login probe",
    });

    expect(screen.getByTestId("route-location").textContent).toBe(
      paths.auth.login,
    );

    expect(screen.getByTestId("return-to").textContent).toBe(
      paths.coffee.dashboard,
    );

    expect(
      screen.queryByRole("heading", {
        name: "Dashboard probe",
      }),
    ).toBeNull();
  });

  it("should allow authenticated user to access dashboard", () => {
    authStore.setAuthenticated(loginResponse);

    renderRoutes(paths.coffee.dashboard);

    expect(
      screen.getByRole("heading", {
        name: "Dashboard probe",
      }),
    ).toBeTruthy();
  });

  it("should redirect to dashboard after successful login", async () => {
    renderRoutes(paths.coffee.dashboard);

    await screen.findByRole("heading", {
      name: "Login probe",
    });

    act(() => {
      authStore.setAuthenticated(loginResponse);
    });

    await screen.findByRole("heading", {
      name: "Dashboard probe",
    });

    expect(screen.getByTestId("route-location").textContent).toBe(
      paths.coffee.dashboard,
    );
  });

  it("should redirect authenticated user away from register", async () => {
    authStore.setAuthenticated(loginResponse);

    renderRoutes(paths.auth.register);

    await screen.findByRole("heading", {
      name: "Dashboard probe",
    });
  });

  it("should allow anonymous user to register", () => {
    renderRoutes(paths.auth.register);

    expect(
      screen.getByRole("heading", {
        name: "Register probe",
      }),
    ).toBeTruthy();
  });

  it("should show loading during authentication bootstrap", () => {
    vi.spyOn(authStore, "getState").mockReturnValue({
      status: "bootstrapping",
      session: null,
    });

    renderRoutes(paths.coffee.dashboard);

    expect(screen.getByRole("status").textContent).toContain(
      "Đang kiểm tra phiên đăng nhập",
    );

    expect(
      screen.queryByRole("heading", {
        name: "Dashboard probe",
      }),
    ).toBeNull();
  });

  it("should handle unavailable authentication service", async () => {
    vi.spyOn(authStore, "getState").mockReturnValue({
      status: "unavailable",
      session: null,
    });

    renderRoutes(paths.coffee.dashboard);

    expect(
      screen.getByRole("heading", {
        name: "Không thể xác minh phiên đăng nhập",
      }),
    ).toBeTruthy();

    expect(
      screen.queryByRole("heading", {
        name: "Dashboard probe",
      }),
    ).toBeNull();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Thử lại",
      }),
    );

    expect(bootstrapMock).toHaveBeenCalledTimes(1);

    fireEvent.click(
      screen.getByRole("link", {
        name: "Đi đến đăng nhập",
      }),
    );

    await screen.findByRole("heading", {
      name: "Login probe",
    });
  });

  it("should preserve dashboard during token refresh", () => {
    authStore.setAuthenticated(loginResponse);

    renderRoutes(paths.coffee.dashboard);

    const originalDashboard = screen.getByRole("heading", {
      name: "Dashboard probe",
    });

    act(() => {
      authStore.beginRefresh();
    });

    expect(authStore.getState().status).toBe("refreshing");

    expect(
      screen.getByRole("heading", {
        name: "Dashboard probe",
      }),
    ).toBe(originalDashboard);
  });

  it("should preserve dashboard until logout completes", async () => {
    authStore.setAuthenticated(loginResponse);

    renderRoutes(paths.coffee.dashboard);

    const originalDashboard = screen.getByRole("heading", {
      name: "Dashboard probe",
    });

    act(() => {
      authStore.beginLogout();
    });

    const attempt = authStore.getState();

    if (attempt.status !== "logging-out") {
      throw new Error("Logout did not start");
    }

    expect(
      screen.getByRole("heading", {
        name: "Dashboard probe",
      }),
    ).toBe(originalDashboard);

    act(() => {
      authStore.completeLogout(attempt);
    });

    await screen.findByRole("heading", {
      name: "Login probe",
    });
  });

  it("should redirect after remote logout", async () => {
    authStore.setAuthenticated(loginResponse);

    renderRoutes(paths.coffee.dashboard);

    act(() => {
      authStore.clearSession("remote-logout");
    });

    await screen.findByRole("heading", {
      name: "Login probe",
    });

    expect(authStore.getState().session).toBeNull();
  });

  it("should allow authenticated user to access password reset route", () => {
    authStore.setAuthenticated(loginResponse);

    renderRoutes(paths.auth.resetPassword);

    expect(
      screen.getByRole("heading", {
        name: "Reset password probe",
      }),
    ).toBeTruthy();
  });

  it("should prevent external redirect after login", async () => {
    authStore.setAuthenticated(loginResponse);

    renderRoutes(paths.auth.login, {
      returnTo: "https://example.com",
    });

    await screen.findByRole("heading", {
      name: "Dashboard probe",
    });

    expect(screen.getByTestId("route-location").textContent).toBe(
      paths.coffee.dashboard,
    );
  });

  it("should redirect coffee root to dashboard", async () => {
    authStore.setAuthenticated(loginResponse);

    renderRoutes(paths.coffee.root);

    await screen.findByRole("heading", {
      name: "Dashboard probe",
    });

    expect(screen.getByTestId("route-location").textContent).toBe(
      paths.coffee.dashboard,
    );
  });
});

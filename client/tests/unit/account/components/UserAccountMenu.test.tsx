// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";

import { MemoryRouter, useLocation } from "react-router-dom";

import { UserAccountMenu } from "../../../../src/features/core/account/components/UserAccountMenu";

import { authStore } from "../../../../src/features/core/auth/stores/auth.store";

import type { AuthLoginResponse } from "../../../../src/features/core/auth/types/auth-state.types";

import { paths } from "../../../../src/routes/paths";

const logoutMock = vi.hoisted(() => ({
  logout: vi.fn(),

  useLogout: vi.fn(),
}));

vi.mock(
  "../../../../src/features/core/auth/hooks/useLogout",

  () => ({
    useLogout: logoutMock.useLogout,
  }),
);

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

function LocationProbe() {
  const location = useLocation();

  return <div data-testid="location">{location.pathname}</div>;
}

function renderMenu() {
  return render(
    <MemoryRouter initialEntries={[paths.coffee.dashboard]}>
      <UserAccountMenu />

      <LocationProbe />
    </MemoryRouter>,
  );
}

async function openMenu() {
  const trigger = screen.getByRole("button", {
    name: "Menu tài khoản",
  });

  fireEvent.keyDown(trigger, {
    key: "Enter",

    code: "Enter",
  });

  return screen.findByRole("menu");
}

describe("user account menu", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    if (typeof ResizeObserver === "undefined") {
      vi.stubGlobal(
        "ResizeObserver",

        class {
          observe() {}

          unobserve() {}

          disconnect() {}
        },
      );
    }

    authStore.clearSession();

    authStore.setAuthenticated(loginResponse);

    logoutMock.logout.mockResolvedValue("success");

    logoutMock.useLogout.mockReturnValue({
      logout: logoutMock.logout,

      isLoggingOut: false,

      errorMessage: null,

      clearError: vi.fn(),
    });
  });

  afterEach(() => {
    cleanup();

    authStore.clearSession();

    vi.unstubAllGlobals();

    vi.restoreAllMocks();
  });

  it("should not render account menu without a session", () => {
    authStore.clearSession();

    renderMenu();

    expect(
      screen.queryByRole("button", {
        name: "Menu tài khoản",
      }),
    ).toBeNull();
  });

  it("should display authenticated user on the menu trigger", () => {
    renderMenu();

    const trigger = screen.getByRole("button", {
      name: "Menu tài khoản",
    });

    expect(within(trigger).getByText("BizOS Test Owner")).toBeTruthy();

    expect(within(trigger).getByText("BO")).toBeTruthy();
  });

  it("should open menu with keyboard and display account actions", async () => {
    renderMenu();

    const menu = await openMenu();

    expect(within(menu).getByText("login.test@bizos.local")).toBeTruthy();

    expect(within(menu).getAllByRole("menuitem")).toHaveLength(4);

    expect(
      within(menu).getByRole("menuitem", {
        name: "Hồ sơ cá nhân",
      }),
    ).toBeTruthy();

    expect(
      within(menu).getByRole("menuitem", {
        name: "Bảo mật",
      }),
    ).toBeTruthy();

    expect(
      within(menu).getByRole("menuitem", {
        name: "Phiên đăng nhập",
      }),
    ).toBeTruthy();
  });

  it.each([
    {
      label: "Hồ sơ cá nhân",

      destination: paths.account.profile,
    },

    {
      label: "Bảo mật",

      destination: paths.account.security,
    },

    {
      label: "Phiên đăng nhập",

      destination: paths.account.sessions,
    },
  ])(
    "should navigate to $destination",

    async ({ label, destination }) => {
      renderMenu();

      const menu = await openMenu();

      fireEvent.click(
        within(menu).getByRole("menuitem", {
          name: label,
        }),
      );

      await waitFor(() => {
        expect(screen.getByTestId("location").textContent).toBe(destination);
      });
    },
  );

  it("should call logout when logout action is selected", async () => {
    renderMenu();

    const menu = await openMenu();

    fireEvent.click(
      within(menu).getByRole("menuitem", {
        name: "Đăng xuất",
      }),
    );

    expect(logoutMock.logout).toHaveBeenCalledTimes(1);
  });

  it("should disable logout during token refresh", async () => {
    authStore.beginRefresh();

    renderMenu();

    const menu = await openMenu();

    const logoutItem = within(menu).getByRole(
      "menuitem",

      {
        name: "Đăng xuất",
      },
    );

    expect(logoutItem.getAttribute("aria-disabled")).toBe("true");

    expect(
      within(menu)
        .getByRole("menuitem", {
          name: "Hồ sơ cá nhân",
        })
        .getAttribute("aria-disabled"),
    ).not.toBe("true");

    fireEvent.click(logoutItem);

    expect(logoutMock.logout).not.toHaveBeenCalled();
  });

  it("should disable menu trigger while logging out", () => {
    authStore.beginLogout();

    renderMenu();

    const trigger = screen.getByRole("button", {
      name: "Menu tài khoản",
    });

    expect(trigger).toHaveProperty("disabled", true);

    expect(within(trigger).getByText("Đang đăng xuất...")).toBeTruthy();
  });

  it("should display logout error outside the menu", () => {
    logoutMock.useLogout.mockReturnValue({
      logout: logoutMock.logout,

      isLoggingOut: false,

      errorMessage: "Không thể đăng xuất. Vui lòng thử lại.",

      clearError: vi.fn(),
    });

    renderMenu();

    expect(screen.getByRole("alert").textContent).toBe(
      "Không thể đăng xuất. Vui lòng thử lại.",
    );
  });

  it("should synchronize user name and avatar after profile update", () => {
    renderMenu();

    expect(screen.getByText("BizOS Test Owner")).toBeTruthy();

    act(() => {
      authStore.setAuthenticated({
        ...loginResponse,

        user: {
          ...loginResponse.user,

          fullName: "Lường Duy Thái",
        },
      });
    });

    const trigger = screen.getByRole("button", {
      name: "Menu tài khoản",
    });

    expect(within(trigger).getByText("Lường Duy Thái")).toBeTruthy();

    expect(within(trigger).getByText("LT")).toBeTruthy();

    expect(screen.queryByText("BizOS Test Owner")).toBeNull();
  });
});

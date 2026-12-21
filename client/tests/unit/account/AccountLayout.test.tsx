// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";

import { MemoryRouter, Route, Routes } from "react-router-dom";

import { AccountLayout } from "../../../src/features/core/account/layouts/AccountLayout";

import { AccountProfilePage } from "../../../src/features/core/account/pages/AccountProfilePage";

import { AccountSecurityPage } from "../../../src/features/core/account/pages/AccountSecurityPage";

import { paths } from "../../../src/routes/paths";

const authMock = vi.hoisted(() => ({
  useAuthState: vi.fn(),
}));

vi.mock(
  "../../../src/features/core/auth/hooks/useAuthState",

  () => ({
    useAuthState: authMock.useAuthState,
  }),
);

vi.mock(
  "../../../src/features/core/account/hooks/useUserProfile",

  () => ({
    useUserProfile: () => {
      const authState = authMock.useAuthState();

      const authSession = authState.session;

      const user = authSession?.response.user;

      const session = authSession?.response.session;

      const hasProfile =
        (authState.status === "authenticated" ||
          authState.status === "refreshing") &&
        Boolean(user) &&
        Boolean(session);

      const profile = hasProfile
        ? {
            ...user,

            phoneNumber: null,

            createdAt: "2026-12-01T08:00:00Z",

            lastLoginAt: "2026-12-21T08:00:00Z",
          }
        : null;

      const identity = hasProfile
        ? {
            userPublicId: user.publicId,

            sessionPublicId: session.publicId,
          }
        : null;

      const state =
        profile && identity
          ? {
              status: "success",

              identity,

              profile,
            }
          : {
              status: "idle",
            };

      return {
        state,

        profile,

        error: null,

        isLoading: false,

        canReload: authState.status === "authenticated" && identity !== null,

        reload: vi.fn().mockResolvedValue(undefined),

        acceptUpdatedProfile: vi.fn().mockReturnValue(true),
      };
    },
  }),
);

const user = {
  publicId: "550e8400-e29b-41d4-a716-446655440000",

  fullName: "BizOS Test Owner",

  email: "login.test@bizos.local",

  avatarUrl: null,

  status: "ACTIVE",

  emailVerified: true,
};

const session = {
  publicId: "660e8400-e29b-41d4-a716-446655440000",

  expiresAt: "2027-01-20T08:00:00Z",
};

function setAuthState(
  status = "authenticated",

  authenticatedUser = user,
) {
  authMock.useAuthState.mockReturnValue({
    status,

    session: {
      response: {
        accessToken: "header.payload.signature",

        tokenType: "Bearer",

        expiresIn: 900,

        user: authenticatedUser,

        session,
      },

      accessTokenExpiresAt: Date.now() + 900_000,
    },
  });
}

function renderAccount(initialPath: string = paths.account.profile) {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route element={<AccountLayout />}>
          <Route
            path={paths.account.profile}
            element={<AccountProfilePage />}
          />

          <Route
            path={paths.account.security}
            element={<AccountSecurityPage />}
          />

          <Route
            path={paths.account.sessions}
            element={<h1>Quản lý phiên đăng nhập</h1>}
          />
        </Route>

        <Route path={paths.coffee.dashboard} element={<h1>Dashboard</h1>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("account layout", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    setAuthState();
  });

  afterEach(() => {
    cleanup();
  });

  it("should render account layout", () => {
    renderAccount();

    expect(screen.getByText("Tài khoản BizOS")).toBeTruthy();
  });

  it("should display authenticated user", () => {
    renderAccount();

    const account = screen.getByRole("region", {
      name: "Tài khoản đang đăng nhập",
    });

    expect(within(account).getByText(user.fullName)).toBeTruthy();

    expect(within(account).getByText(user.email)).toBeTruthy();
  });

  it("should render three account navigation links", () => {
    renderAccount();

    const navigation = screen.getByRole("navigation", {
      name: "Điều hướng tài khoản",
    });

    expect(within(navigation).getAllByRole("link")).toHaveLength(3);
  });

  it("should highlight profile navigation", () => {
    renderAccount();

    expect(
      screen
        .getByRole("link", {
          name: "Hồ sơ cá nhân",
        })
        .getAttribute("aria-current"),
    ).toBe("page");
  });

  it("should render profile page", () => {
    renderAccount();

    expect(
      screen.getByRole("heading", {
        name: "Hồ sơ cá nhân",
      }),
    ).toBeTruthy();
  });

  it("should display verified email status", () => {
    renderAccount();

    expect(screen.getByText("Đã xác thực")).toBeTruthy();
  });

  it("should navigate to security page", () => {
    renderAccount();

    fireEvent.click(
      screen.getByRole("link", {
        name: "Bảo mật",
      }),
    );

    expect(
      screen.getByRole("heading", {
        name: "Bảo mật tài khoản",
      }),
    ).toBeTruthy();
  });

  it("should highlight security navigation", () => {
    renderAccount(paths.account.security);

    expect(
      screen
        .getByRole("link", {
          name: "Bảo mật",
        })
        .getAttribute("aria-current"),
    ).toBe("page");
  });

  it("should navigate to sessions page", () => {
    renderAccount();

    fireEvent.click(
      screen.getByRole("link", {
        name: "Phiên đăng nhập",
      }),
    );

    expect(
      screen.getByRole("heading", {
        name: "Quản lý phiên đăng nhập",
      }),
    ).toBeTruthy();
  });

  it("should highlight sessions navigation", () => {
    renderAccount(paths.account.sessions);

    expect(
      screen
        .getByRole("link", {
          name: "Phiên đăng nhập",
        })
        .getAttribute("aria-current"),
    ).toBe("page");
  });

  it("should navigate back to dashboard", () => {
    renderAccount();

    fireEvent.click(
      screen.getByRole("link", {
        name: "Quay lại Dashboard",
      }),
    );

    expect(
      screen.getByRole("heading", {
        name: "Dashboard",
      }),
    ).toBeTruthy();
  });

  it("should disable navigation while logging out", () => {
    setAuthState("logging-out");

    renderAccount();

    const navigation = screen.getByRole("navigation");

    expect(within(navigation).queryAllByRole("link")).toHaveLength(0);

    expect(
      screen.getByRole("button", {
        name: "Quay lại Dashboard",
      }),
    ).toHaveProperty("disabled", true);
  });

  it("should retain navigation while refreshing", () => {
    setAuthState("refreshing");

    renderAccount();

    const navigation = screen.getByRole("navigation");

    expect(within(navigation).getAllByRole("link")).toHaveLength(3);
  });

  it("should not render account content without a session", () => {
    authMock.useAuthState.mockReturnValue({
      status: "anonymous",

      session: null,
    });

    renderAccount();

    expect(screen.queryByRole("main")).toBeNull();
  });

  it("should display unverified email status", () => {
    setAuthState("authenticated", {
      ...user,

      emailVerified: false,
    });

    renderAccount();

    expect(screen.getByText("Chưa xác thực")).toBeTruthy();
  });
});

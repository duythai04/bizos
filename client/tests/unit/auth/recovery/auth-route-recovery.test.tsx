// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";

import { createMemoryRouter, RouterProvider } from "react-router-dom";

import { routes } from "../../../../src/routes/router";

import { paths } from "../../../../src/routes/paths";

import { authStore } from "../../../../src/features/core/auth/stores/auth.store";

import type { AuthLoginResponse } from "../../../../src/features/core/auth/types/auth-state.types";

const bootstrapMock = vi.hoisted(() => ({
  bootstrap: vi.fn(),
}));

vi.mock(
  "../../../../src/features/core/auth/services/auth-bootstrap.service",

  async (importOriginal) => {
    const original =
      await importOriginal<
        typeof import("../../../../src/features/core/auth/services/auth-bootstrap.service")
      >();

    return {
      ...original,

      bootstrapAuth: bootstrapMock.bootstrap,
    };
  },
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

const activeRouters: ReturnType<typeof createMemoryRouter>[] = [];

function setUnavailable() {
  authStore.clearSession();

  authStore.prepareSyncBootstrap();

  const attempt = authStore.beginBootstrap();

  if (!attempt) {
    throw new Error("Unable to initialize bootstrap test state");
  }

  authStore.failBootstrap(attempt, "unavailable");
}

function mockSuccessfulRecovery() {
  bootstrapMock.bootstrap.mockImplementation(async () => {
    const attempt = authStore.beginBootstrap();

    if (!attempt) {
      return "ignored";
    }

    authStore.completeBootstrap(
      attempt,

      loginResponse,
    );

    return "authenticated";
  });
}

function mockFailedRecovery(failure: "anonymous" | "unavailable") {
  bootstrapMock.bootstrap.mockImplementation(async () => {
    const attempt = authStore.beginBootstrap();

    if (!attempt) {
      return "ignored";
    }

    authStore.failBootstrap(
      attempt,

      failure,
    );

    return failure;
  });
}

function renderRoute(pathname: string = paths.account.security) {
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

async function openLoginFromUnavailableRoute() {
  const link = await screen.findByRole(
    "link",

    {
      name: "Đi đến đăng nhập",
    },
  );

  fireEvent.click(link);

  await screen.findByRole("heading", {
    name: /^Đăng nhập$/,
  });
}

describe("authentication route recovery", () => {
  beforeEach(() => {
    vi.resetAllMocks();

    setUnavailable();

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

  it("should protect account content when authentication is unavailable", async () => {
    const router = renderRoute();

    expect(
      await screen.findByRole("heading", {
        name: "Không thể xác minh phiên đăng nhập",
      }),
    ).toBeTruthy();

    expect(router.state.location.pathname).toBe(paths.account.security);

    expect(
      screen.queryByRole("heading", {
        name: "Bảo mật tài khoản",
      }),
    ).toBeNull();

    expect(authStore.getAccessToken()).toBeNull();
  });

  it("should restore protected route after successful recovery", async () => {
    mockSuccessfulRecovery();

    const router = renderRoute();

    fireEvent.click(
      await screen.findByRole("button", {
        name: "Thử lại",
      }),
    );

    expect(
      await screen.findByRole("heading", {
        name: "Bảo mật tài khoản",
      }),
    ).toBeTruthy();

    expect(router.state.location.pathname).toBe(paths.account.security);

    expect(authStore.getState().status).toBe("authenticated");

    expect(bootstrapMock.bootstrap).toHaveBeenCalledTimes(1);
  });

  it("should remain unavailable after temporary recovery failure", async () => {
    mockFailedRecovery("unavailable");

    const router = renderRoute();

    fireEvent.click(
      await screen.findByRole("button", {
        name: "Thử lại",
      }),
    );

    expect(
      await screen.findByRole("heading", {
        name: "Không thể xác minh phiên đăng nhập",
      }),
    ).toBeTruthy();

    expect(authStore.getState().status).toBe("unavailable");

    expect(router.state.location.pathname).toBe(paths.account.security);

    expect(
      screen.getByRole("button", {
        name: "Thử lại",
      }),
    ).toHaveProperty("disabled", false);
  });

  it("should redirect to login when recovery confirms missing session", async () => {
    mockFailedRecovery("anonymous");

    const router = renderRoute();

    fireEvent.click(
      await screen.findByRole("button", {
        name: "Thử lại",
      }),
    );

    await screen.findByRole("heading", {
      name: /^Đăng nhập$/,
    });

    expect(authStore.getState().status).toBe("anonymous");

    expect(router.state.location.pathname).toBe(paths.auth.login);

    expect(router.state.location.state).toEqual({
      returnTo: paths.account.security,
    });
  });

  it("should allow recovery from login page and preserve return destination", async () => {
    mockSuccessfulRecovery();

    const router = renderRoute();

    await openLoginFromUnavailableRoute();

    expect(router.state.location.state).toEqual({
      returnTo: paths.account.security,
    });

    fireEvent.click(
      screen.getByRole("button", {
        name: "Thử khôi phục phiên",
      }),
    );

    await screen.findByRole("heading", {
      name: "Bảo mật tài khoản",
    });

    expect(authStore.getState().status).toBe("authenticated");

    expect(router.state.location.pathname).toBe(paths.account.security);
  });

  it("should allow another recovery attempt after login recovery fails", async () => {
    mockFailedRecovery("unavailable");

    const router = renderRoute();

    await openLoginFromUnavailableRoute();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Thử khôi phục phiên",
      }),
    );

    expect(
      await screen.findByRole("heading", {
        name: /^Đăng nhập$/,
      }),
    ).toBeTruthy();

    expect(router.state.location.pathname).toBe(paths.auth.login);

    expect(
      screen.getByRole("button", {
        name: "Thử khôi phục phiên",
      }),
    ).toHaveProperty("disabled", false);

    mockSuccessfulRecovery();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Thử khôi phục phiên",
      }),
    );

    await screen.findByRole("heading", {
      name: "Bảo mật tài khoản",
    });

    expect(bootstrapMock.bootstrap).toHaveBeenCalledTimes(2);

    expect(authStore.getState().status).toBe("authenticated");
  });

  it("should not show session recovery action to normal anonymous visitors", async () => {
    authStore.clearSession("no-session");

    renderRoute(paths.auth.login);

    await screen.findByRole("heading", {
      name: /^Đăng nhập$/,
    });

    expect(
      screen.queryByRole("button", {
        name: "Thử khôi phục phiên",
      }),
    ).toBeNull();

    expect(bootstrapMock.bootstrap).not.toHaveBeenCalled();
  });

  it("should keep protected content hidden while recovery is pending", async () => {
    let finishRecovery: (() => void) | undefined;

    bootstrapMock.bootstrap.mockImplementation(() => {
      const attempt = authStore.beginBootstrap();

      if (!attempt) {
        return Promise.resolve("ignored");
      }

      return new Promise<string>((resolve) => {
        finishRecovery = () => {
          authStore.completeBootstrap(
            attempt,

            loginResponse,
          );

          resolve("authenticated");
        };
      });
    });

    renderRoute();

    fireEvent.click(
      await screen.findByRole("button", {
        name: "Thử lại",
      }),
    );

    expect(authStore.getState().status).toBe("bootstrapping");

    expect(screen.getByText("Đang kiểm tra phiên đăng nhập...")).toBeTruthy();

    expect(
      screen.queryByRole("heading", {
        name: "Bảo mật tài khoản",
      }),
    ).toBeNull();

    act(() => {
      finishRecovery?.();
    });

    expect(
      await screen.findByRole("heading", {
        name: "Bảo mật tài khoản",
      }),
    ).toBeTruthy();
  });
});

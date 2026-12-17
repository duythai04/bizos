// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";

import { StrictMode } from "react";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";

import { MemoryRouter, useLocation } from "react-router-dom";

import { ApiError } from "../../../../src/lib/http";

import { VerifyEmailPage } from "../../../../src/features/core/auth/pages/VerifyEmailPage";

import type { VerifyEmailResponse } from "../../../../src/features/core/auth/types";

const { verifyEmailMock } = vi.hoisted(() => ({
  verifyEmailMock: vi.fn(),
}));

vi.mock("../../../../src/features/core/auth/api", () => ({
  authApi: {
    verifyEmail: verifyEmailMock,
  },
}));

const validToken = "a".repeat(43);

const successResponse: VerifyEmailResponse = {
  emailVerified: true,
  status: "ACTIVE",
};

function LocationProbe() {
  const location = useLocation();

  return (
    <output data-testid="current-location">
      {location.pathname}
      {location.search}
      {location.hash}
    </output>
  );
}

function renderPage(url = `/auth/verify-email#token=${validToken}`) {
  return render(
    <StrictMode>
      <MemoryRouter initialEntries={[url]}>
        <VerifyEmailPage />

        <LocationProbe />
      </MemoryRouter>
    </StrictMode>,
  );
}

async function clickVerify() {
  const button = await screen.findByRole("button", {
    name: "Xác thực email",
  });

  fireEvent.click(button);
}

beforeEach(() => {
  verifyEmailMock.mockReset();
});

afterEach(cleanup);

describe("VerifyEmailPage", () => {
  it("should render verification confirmation", async () => {
    renderPage();

    expect(
      await screen.findByRole("heading", {
        name: "Xác nhận địa chỉ email",
      }),
    ).toBeInTheDocument();
  });

  it("should remove token from router location", async () => {
    renderPage();

    await waitFor(() => {
      expect(screen.getByTestId("current-location")).toHaveTextContent(
        /^\/auth\/verify-email$/,
      );
    });

    expect(screen.getByTestId("current-location")).not.toHaveTextContent(
      validToken,
    );
  });

  it("should not verify automatically", async () => {
    renderPage();

    await screen.findByRole("button", {
      name: "Xác thực email",
    });

    expect(verifyEmailMock).not.toHaveBeenCalled();
  });

  it("should reject missing token", async () => {
    renderPage("/auth/verify-email");

    expect(
      await screen.findByRole("heading", {
        name: "Liên kết xác thực không hợp lệ",
      }),
    ).toBeInTheDocument();

    expect(verifyEmailMock).not.toHaveBeenCalled();
  });

  it("should reject malformed token", async () => {
    renderPage("/auth/verify-email#token=invalid");

    expect(
      await screen.findByRole("heading", {
        name: "Liên kết xác thực không hợp lệ",
      }),
    ).toBeInTheDocument();

    expect(verifyEmailMock).not.toHaveBeenCalled();
  });

  it("should reject duplicate fragment tokens", async () => {
    renderPage(`/auth/verify-email#token=${validToken}&token=${validToken}`);

    expect(
      await screen.findByRole("heading", {
        name: "Liên kết xác thực không hợp lệ",
      }),
    ).toBeInTheDocument();

    expect(verifyEmailMock).not.toHaveBeenCalled();
  });

  it("should not accept query parameter tokens", async () => {
    renderPage(`/auth/verify-email?token=${validToken}`);

    expect(
      await screen.findByRole("heading", {
        name: "Liên kết xác thực không hợp lệ",
      }),
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByTestId("current-location")).toHaveTextContent(
        /^\/auth\/verify-email$/,
      );
    });

    expect(verifyEmailMock).not.toHaveBeenCalled();
  });

  it("should submit verification token", async () => {
    verifyEmailMock.mockResolvedValue(successResponse);

    renderPage();

    await clickVerify();

    await waitFor(() => {
      expect(verifyEmailMock).toHaveBeenCalledWith(
        {
          token: validToken,
        },
        {
          signal: expect.any(AbortSignal),
        },
      );
    });
  });

  it("should display verification success", async () => {
    verifyEmailMock.mockResolvedValue(successResponse);

    renderPage();

    await clickVerify();

    expect(
      await screen.findByRole("heading", {
        name: "Xác thực email thành công!",
      }),
    ).toBeInTheDocument();
  });

  it("should provide login navigation", async () => {
    verifyEmailMock.mockResolvedValue(successResponse);

    renderPage();

    await clickVerify();

    expect(
      await screen.findByRole("link", {
        name: "Đăng nhập ngay",
      }),
    ).toHaveAttribute("href", "/auth/login");
  });

  it("should focus success heading", async () => {
    verifyEmailMock.mockResolvedValue(successResponse);

    renderPage();

    await clickVerify();

    const heading = await screen.findByRole("heading", {
      name: "Xác thực email thành công!",
    });

    expect(heading).toHaveFocus();
  });

  it("should handle invalid backend token", async () => {
    verifyEmailMock.mockRejectedValue(
      new ApiError({
        kind: "http",
        status: 400,
        code: "INVALID_TOKEN",
        message: "Invalid token",
      }),
    );

    renderPage();

    await clickVerify();

    expect(
      await screen.findByRole("heading", {
        name: "Liên kết xác thực không hợp lệ",
      }),
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("button", {
        name: "Thử lại",
      }),
    ).not.toBeInTheDocument();
  });

  it("should handle rate limiting", async () => {
    verifyEmailMock.mockRejectedValue(
      new ApiError({
        kind: "http",
        status: 429,
        code: "TOO_MANY_ATTEMPTS",
        message: "Rate limited",
        retryAfterSeconds: 60,
      }),
    );

    renderPage();

    await clickVerify();

    expect(await screen.findByText(/thử lại sau 60 giây/)).toBeInTheDocument();
  });

  it("should allow manual retry after network error", async () => {
    verifyEmailMock
      .mockRejectedValueOnce(
        new ApiError({
          kind: "network",
          code: "NETWORK_ERROR",
          message: "Network error",
        }),
      )
      .mockResolvedValueOnce(successResponse);

    renderPage();

    await clickVerify();

    const retryButton = await screen.findByRole("button", {
      name: "Thử lại",
    });

    expect(verifyEmailMock).toHaveBeenCalledTimes(1);

    fireEvent.click(retryButton);

    expect(
      await screen.findByRole("heading", {
        name: "Xác thực email thành công!",
      }),
    ).toBeInTheDocument();

    expect(verifyEmailMock).toHaveBeenCalledTimes(2);
  });

  it("should prevent duplicate requests", async () => {
    let resolveRequest: (value: VerifyEmailResponse) => void = () => undefined;

    verifyEmailMock.mockImplementation(
      () =>
        new Promise<VerifyEmailResponse>((resolve) => {
          resolveRequest = resolve;
        }),
    );

    renderPage();

    await clickVerify();

    const loadingButton = await screen.findByRole("button", {
      name: "Đang xác thực email...",
    });

    expect(loadingButton).toBeDisabled();

    fireEvent.click(loadingButton);

    expect(verifyEmailMock).toHaveBeenCalledTimes(1);

    resolveRequest(successResponse);

    expect(
      await screen.findByRole("heading", {
        name: "Xác thực email thành công!",
      }),
    ).toBeInTheDocument();
  });

  it("should abort pending request on unmount", async () => {
    verifyEmailMock.mockImplementation(() => new Promise(() => undefined));

    const { unmount } = renderPage();

    await clickVerify();

    await waitFor(() => {
      expect(verifyEmailMock).toHaveBeenCalledTimes(1);
    });

    const signal = verifyEmailMock.mock.calls[0][1].signal;

    unmount();

    expect(signal.aborted).toBe(true);
  });

  it("should reject inconsistent success response", async () => {
    verifyEmailMock.mockResolvedValue({
      emailVerified: false,
      status: "PENDING_VERIFICATION",
    });

    renderPage();

    await clickVerify();

    expect(
      await screen.findByRole("heading", {
        name: "Không thể xác thực email",
      }),
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("heading", {
        name: "Xác thực email thành công!",
      }),
    ).not.toBeInTheDocument();
  });

  it("should not persist verification token", async () => {
    const storageSpy = vi.spyOn(Storage.prototype, "setItem");

    try {
      renderPage();

      await screen.findByRole("button", {
        name: "Xác thực email",
      });

      expect(   
        storageSpy.mock.calls.some(([, value]) =>
          String(value).includes(validToken),
        ),
      ).toBe(false);
    } finally {
      storageSpy.mockRestore();
    }
  });
});

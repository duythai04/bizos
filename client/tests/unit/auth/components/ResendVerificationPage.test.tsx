// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";

import { StrictMode } from "react";

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";

import { MemoryRouter } from "react-router-dom";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "../../../../src/lib/http";

import { ResendVerificationPage } from "../../../../src/features/core/auth/pages/ResendVerificationPage";

const { resendMock } = vi.hoisted(() => ({
  resendMock: vi.fn(),
}));

vi.mock("../../../../src/features/core/auth/api", () => ({
  authApi: {
    resendVerification: resendMock,
  },
}));

function renderPage() {
  return render(
    <StrictMode>
      <MemoryRouter initialEntries={["/auth/resend-verification"]}>
        <ResendVerificationPage />
      </MemoryRouter>
    </StrictMode>,
  );
}

function getEmailInput() {
  return screen.getByLabelText(/^Địa chỉ email\s*\*?$/);
}

function fillEmail(email = "resend.test@bizos.local") {
  fireEvent.change(getEmailInput(), {
    target: {
      value: email,
    },
  });
}

function submitForm() {
  fireEvent.click(
    screen.getByRole("button", {
      name: "Gửi lại email xác thực",
    }),
  );
}

beforeEach(() => {
  resendMock.mockReset();
});

afterEach(() => {
  cleanup();

  vi.restoreAllMocks();

  vi.useRealTimers();
});

describe("ResendVerificationPage", () => {
  it("should render email form", () => {
    renderPage();

    expect(getEmailInput()).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: "Gửi lại email xác thực",
      }),
    ).toBeInTheDocument();
  });

  it("should not submit automatically", () => {
    renderPage();

    expect(resendMock).not.toHaveBeenCalled();
  });

  it("should reject empty email", async () => {
    renderPage();

    submitForm();

    await waitFor(() => {
      expect(getEmailInput()).toHaveAttribute("aria-invalid", "true");
    });

    expect(resendMock).not.toHaveBeenCalled();
  });

  it("should reject invalid email", async () => {
    renderPage();

    fillEmail("invalid-email");

    submitForm();

    await waitFor(() => {
      expect(getEmailInput()).toHaveAttribute("aria-invalid", "true");
    });

    expect(resendMock).not.toHaveBeenCalled();
  });

  it("should submit normalized email", async () => {
    resendMock.mockResolvedValue({
      accepted: true,
    });

    renderPage();

    fillEmail("  RESEND.TEST@BIZOS.LOCAL  ");

    submitForm();

    await waitFor(() => {
      expect(resendMock).toHaveBeenCalledWith(
        {
          email: "resend.test@bizos.local",
        },
        {
          signal: expect.any(AbortSignal),
        },
      );
    });
  });

  it("should display generic success", async () => {
    resendMock.mockResolvedValue({
      accepted: true,
    });

    renderPage();

    fillEmail();

    submitForm();

    expect(
      await screen.findByRole("heading", {
        name: "Yêu cầu đã được tiếp nhận!",
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        /Nếu địa chỉ email này thuộc một tài khoản chưa được xác thực/,
      ),
    ).toBeInTheDocument();
  });

  it.each(["unknown@bizos.local", "active@bizos.local", "pending@bizos.local"])(
    "should render identical success for accepted email %#",
    async (email) => {
      resendMock.mockResolvedValue({
        accepted: true,
      });

      renderPage();

      fillEmail(email);

      submitForm();

      expect(
        await screen.findByRole("heading", {
          name: "Yêu cầu đã được tiếp nhận!",
        }),
      ).toBeInTheDocument();

      expect(
        screen.getByText(
          /Nếu địa chỉ email này thuộc một tài khoản chưa được xác thực/,
        ),
      ).toBeInTheDocument();
    },
  );

  it("should display submitted email", async () => {
    resendMock.mockResolvedValue({
      accepted: true,
    });

    renderPage();

    fillEmail();

    submitForm();

    expect(
      await screen.findByText("resend.test@bizos.local"),
    ).toBeInTheDocument();
  });

  it("should disable resend during cooldown", async () => {
    resendMock.mockResolvedValue({
      accepted: true,
    });

    renderPage();

    fillEmail();

    submitForm();

    const button = await screen.findByRole("button", {
      name: /^Gửi lại sau \d+s$/,
    });

    expect(button).toBeDisabled();

    fireEvent.click(button);

    expect(resendMock).toHaveBeenCalledTimes(1);
  });

  it("should disable email changes during cooldown", async () => {
    resendMock.mockResolvedValue({
      accepted: true,
    });

    renderPage();

    fillEmail();

    submitForm();

    expect(
      await screen.findByRole("button", {
        name: "Thay đổi địa chỉ email",
      }),
    ).toBeDisabled();
  });

  it("should enable resend after cooldown", async () => {
    let now = Date.now();

    vi.spyOn(Date, "now").mockImplementation(() => now);

    resendMock.mockResolvedValue({
      accepted: true,
    });

    renderPage();

    fillEmail();

    submitForm();

    await screen.findByRole("heading", {
      name: "Yêu cầu đã được tiếp nhận!",
    });

    act(() => {
      now += 60_000;

      document.dispatchEvent(new Event("visibilitychange"));
    });

    const resendButton = await screen.findByRole("button", {
      name: "Gửi lại email",
    });

    expect(resendButton).toBeEnabled();

    fireEvent.click(resendButton);

    await waitFor(() => {
      expect(resendMock).toHaveBeenCalledTimes(2);
    });
  });

  it("should allow editing email after cooldown", async () => {
    let now = Date.now();

    vi.spyOn(Date, "now").mockImplementation(() => now);

    resendMock.mockResolvedValue({
      accepted: true,
    });

    renderPage();

    fillEmail();

    submitForm();

    await screen.findByRole("heading", {
      name: "Yêu cầu đã được tiếp nhận!",
    });

    act(() => {
      now += 60_000;

      document.dispatchEvent(new Event("visibilitychange"));
    });

    fireEvent.click(
      screen.getByRole("button", {
        name: "Thay đổi địa chỉ email",
      }),
    );

    expect(getEmailInput()).toHaveValue("resend.test@bizos.local");
  });

  it("should handle rate limiting", async () => {
    resendMock.mockRejectedValue(
      new ApiError({
        kind: "http",
        status: 429,
        code: "TOO_MANY_ATTEMPTS",
        message: "Rate limited",
        retryAfterSeconds: 120,
      }),
    );

    renderPage();

    fillEmail();

    submitForm();

    expect(await screen.findByRole("alert")).toHaveTextContent("120 giây");

    expect(
      screen.getByRole("button", {
        name: /^Gửi lại sau \d+s$/,
      }),
    ).toBeDisabled();
  });

  it("should handle unavailable service", async () => {
    resendMock.mockRejectedValue(
      new ApiError({
        kind: "http",
        status: 503,
        code: "RATE_LIMIT_UNAVAILABLE",
        message: "Service unavailable",
        retryAfterSeconds: 5,
      }),
    );

    renderPage();

    fillEmail();

    submitForm();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Dịch vụ gửi email đang tạm gián đoạn",
    );

    expect(
      screen.getByRole("button", {
        name: /^Gửi lại sau \d+s$/,
      }),
    ).toBeDisabled();
  });

  it("should handle network errors", async () => {
    resendMock.mockRejectedValue(
      new ApiError({
        kind: "network",
        code: "NETWORK_ERROR",
        message: "Network error",
      }),
    );

    renderPage();

    fillEmail();

    submitForm();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Không thể kết nối đến hệ thống",
    );

    expect(
      screen.getByRole("button", {
        name: "Gửi lại email xác thực",
      }),
    ).toBeEnabled();
  });

  it("should allow manual retry after csrf error", async () => {
    resendMock
      .mockRejectedValueOnce(
        new ApiError({
          kind: "http",
          status: 403,
          code: "INVALID_CSRF_TOKEN",
          message: "Invalid csrf token",
        }),
      )
      .mockResolvedValueOnce({
        accepted: true,
      });

    renderPage();

    fillEmail();

    submitForm();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Phiên bảo mật đã thay đổi",
    );

    expect(resendMock).toHaveBeenCalledTimes(1);

    submitForm();

    expect(
      await screen.findByRole("heading", {
        name: "Yêu cầu đã được tiếp nhận!",
      }),
    ).toBeInTheDocument();

    expect(resendMock).toHaveBeenCalledTimes(2);
  });

  it("should prevent duplicate requests", async () => {
    resendMock.mockImplementation(() => new Promise(() => undefined));

    renderPage();

    fillEmail();

    submitForm();

    const button = await screen.findByRole("button", {
      name: "Đang xử lý yêu cầu...",
    });

    expect(button).toBeDisabled();

    fireEvent.click(button);

    expect(resendMock).toHaveBeenCalledTimes(1);
  });

  it("should abort request on unmount", async () => {
    resendMock.mockImplementation(() => new Promise(() => undefined));

    const { unmount } = renderPage();

    fillEmail();

    submitForm();

    await waitFor(() => {
      expect(resendMock).toHaveBeenCalledTimes(1);
    });

    const signal = resendMock.mock.calls[0][1].signal;

    unmount();

    expect(signal.aborted).toBe(true);
  });

  it("should reject inconsistent success response", async () => {
    resendMock.mockResolvedValue({
      accepted: false,
    });

    renderPage();

    fillEmail();

    submitForm();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Không thể xử lý yêu cầu",
    );

    expect(
      screen.queryByRole("heading", {
        name: "Yêu cầu đã được tiếp nhận!",
      }),
    ).not.toBeInTheDocument();
  });

  it("should provide login navigation", async () => {
    resendMock.mockResolvedValue({
      accepted: true,
    });

    renderPage();

    fillEmail();

    submitForm();

    expect(
      await screen.findByRole("link", {
        name: "Đi đến trang đăng nhập",
      }),
    ).toHaveAttribute("href", "/auth/login");
  });
});

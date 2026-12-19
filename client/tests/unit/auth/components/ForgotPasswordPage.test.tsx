// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";

import { MemoryRouter } from "react-router-dom";

import { ApiError } from "../../../../src/lib/http";

import { ForgotPasswordPage } from "../../../../src/features/core/auth/pages/ForgotPasswordPage";

const apiMock = vi.hoisted(() => ({
  forgotPassword: vi.fn(),
}));

vi.mock("../../../../src/features/core/auth/api/auth.api", () => ({
  authApi: apiMock,
}));

function createApiError(status: number, code: string) {
  return Object.defineProperties(Object.create(ApiError.prototype), {
    status: { value: status },
    code: { value: code },
    kind: { value: "http" },
  });
}

function renderPage() {
  return render(
    <MemoryRouter>
      <ForgotPasswordPage />
    </MemoryRouter>,
  );
}

function getEmailInput() {
  return screen.getByLabelText(/^Địa chỉ email\s*\*?$/);
}

function getSubmitButton() {
  return screen.getByRole("button", {
    name: "Gửi liên kết đặt lại mật khẩu",
  });
}

function fillEmail(email = "login.test@bizos.local") {
  fireEvent.change(getEmailInput(), {
    target: {
      value: email,
    },
  });
}

describe("ForgotPasswordPage", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it("should render forgot password form", () => {
    renderPage();

    expect(getEmailInput()).toBeTruthy();

    expect(getSubmitButton()).toBeTruthy();

    expect(
      screen.getByRole("link", {
        name: "Quay lại đăng nhập",
      }),
    ).toBeTruthy();
  });

  it("should reject empty email", async () => {
    renderPage();

    fireEvent.click(getSubmitButton());

    await waitFor(() => {
      expect(screen.getAllByRole("alert").length).toBeGreaterThan(0);
    });

    expect(apiMock.forgotPassword).not.toHaveBeenCalled();
  });

  it("should reject malformed email", async () => {
    renderPage();

    fillEmail("invalid-email");

    fireEvent.click(getSubmitButton());

    await waitFor(() => {
      expect(screen.getAllByRole("alert").length).toBeGreaterThan(0);
    });

    expect(apiMock.forgotPassword).not.toHaveBeenCalled();
  });

  it("should submit normalized email", async () => {
    apiMock.forgotPassword.mockResolvedValue({});

    renderPage();

    fillEmail("  LOGIN.TEST@BIZOS.LOCAL  ");

    fireEvent.click(getSubmitButton());

    await waitFor(() => {
      expect(apiMock.forgotPassword).toHaveBeenCalledWith(
        {
          email: "login.test@bizos.local",
        },

        expect.objectContaining({
          signal: expect.anything(),
        }),
      );
    });
  });

  it.each(["login.test@bizos.local", "unknown-user@bizos.local"])(
    "should display generic accepted response for %s",
    async (email) => {
      apiMock.forgotPassword.mockResolvedValue({});

      renderPage();

      fillEmail(email);

      fireEvent.click(getSubmitButton());

      expect(
        await screen.findByText(/Nếu email của bạn đủ điều kiện/),
      ).toBeTruthy();
    },
  );

  it("should display validation error", async () => {
    apiMock.forgotPassword.mockRejectedValue(
      createApiError(400, "VALIDATION_ERROR"),
    );

    renderPage();

    fillEmail();

    fireEvent.click(getSubmitButton());

    expect(await screen.findByText("Địa chỉ email không hợp lệ.")).toBeTruthy();
  });

  it("should handle rate limit", async () => {
    apiMock.forgotPassword.mockRejectedValue(
      createApiError(429, "RATE_LIMIT_EXCEEDED"),
    );

    renderPage();

    fillEmail();

    fireEvent.click(getSubmitButton());

    const button = await screen.findByRole("button", {
      name: /Thử lại sau/,
    });

    expect((button as HTMLButtonElement).disabled).toBe(true);
  });

  it("should disable submit while sending", async () => {
    apiMock.forgotPassword.mockImplementation(() => new Promise(() => {}));

    renderPage();

    fillEmail();

    fireEvent.click(getSubmitButton());

    const button = await screen.findByRole("button", {
      name: "Đang gửi yêu cầu...",
    });

    expect((button as HTMLButtonElement).disabled).toBe(true);

    expect(apiMock.forgotPassword).toHaveBeenCalledTimes(1);
  });

  it("should allow another request after success", async () => {
    apiMock.forgotPassword.mockResolvedValue({});

    renderPage();

    fillEmail();

    fireEvent.click(getSubmitButton());

    const button = await screen.findByRole("button", {
      name: "Gửi yêu cầu khác",
    });

    fireEvent.click(button);

    expect(getEmailInput()).toBeTruthy();
  });

  it("should abort pending request on unmount", async () => {
    apiMock.forgotPassword.mockImplementation(() => new Promise(() => {}));

    const page = renderPage();

    fillEmail();

    fireEvent.click(getSubmitButton());

    await waitFor(() => {
      expect(apiMock.forgotPassword).toHaveBeenCalledTimes(1);
    });

    const signal = apiMock.forgotPassword.mock.calls[0][1].signal;

    page.unmount();

    expect(signal.aborted).toBe(true);
  });
});

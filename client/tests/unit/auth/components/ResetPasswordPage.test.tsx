// @vitest-environment jsdom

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

import { ResetPasswordPage } from "../../../../src/features/core/auth/pages/ResetPasswordPage";

const apiMock = vi.hoisted(() => ({
  resetPassword: vi.fn(),
}));

vi.mock("../../../../src/features/core/auth/api/auth.api", () => ({
  authApi: apiMock,
}));

const validToken = "A".repeat(43);

const validPassword = "NewTestPassword123!";

const resetResponse = {
  passwordReset: true,
};

function createApiError(status: number, code: string) {
  return Object.defineProperties(Object.create(ApiError.prototype), {
    status: { value: status },
    code: { value: code },
    kind: { value: "http" },
  });
}

function LocationObserver() {
  const location = useLocation();

  return <div data-testid="location-hash">{location.hash}</div>;
}

function renderPage(hash = `#token=${validToken}`) {
  return render(
    <MemoryRouter initialEntries={[`/auth/reset-password${hash}`]}>
      <ResetPasswordPage />

      <LocationObserver />
    </MemoryRouter>,
  );
}

function getPasswordInput() {
  return screen.getByLabelText(/^Mật khẩu mới\s*\*?$/);
}

function getConfirmPasswordInput() {
  return screen.getByLabelText(/^Xác nhận mật khẩu mới\s*\*?$/);
}

function getSubmitButton() {
  return screen.getByRole("button", {
    name: /^Đặt lại mật khẩu$/,
  });
}

function fillForm(password = validPassword, confirmPassword = password) {
  fireEvent.change(getPasswordInput(), {
    target: {
      value: password,
    },
  });

  fireEvent.change(getConfirmPasswordInput(), {
    target: {
      value: confirmPassword,
    },
  });
}

describe("ResetPasswordPage", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it("should render reset password form", () => {
    renderPage();

    expect(getPasswordInput()).toBeTruthy();

    expect(getConfirmPasswordInput()).toBeTruthy();

    expect(getSubmitButton()).toBeTruthy();
  });

  it("should remove token from url fragment", async () => {
    renderPage();

    await waitFor(() => {
      expect(screen.getByTestId("location-hash").textContent).toBe("");
    });
  });

  it("should reject missing token", () => {
    renderPage("");

    expect(
      screen.getByRole("link", {
        name: "Yêu cầu liên kết mới",
      }),
    ).toBeTruthy();

    expect(apiMock.resetPassword).not.toHaveBeenCalled();
  });

  it("should reject malformed token", () => {
    renderPage("#token=invalid");

    expect(
      screen.getByRole("link", {
        name: "Yêu cầu liên kết mới",
      }),
    ).toBeTruthy();

    expect(apiMock.resetPassword).not.toHaveBeenCalled();
  });

  it("should reject short password", async () => {
    renderPage();

    fillForm("123");

    fireEvent.click(getSubmitButton());

    await waitFor(() => {
      expect(screen.getAllByRole("alert").length).toBeGreaterThan(0);
    });

    expect(apiMock.resetPassword).not.toHaveBeenCalled();
  });

  it("should reject mismatched passwords", async () => {
    renderPage();

    fillForm(validPassword, "DifferentPassword123!");

    fireEvent.click(getSubmitButton());

    await waitFor(() => {
      expect(screen.getAllByRole("alert").length).toBeGreaterThan(0);
    });

    expect(apiMock.resetPassword).not.toHaveBeenCalled();
  });

  it("should submit valid reset request", async () => {
    apiMock.resetPassword.mockResolvedValue(resetResponse);

    renderPage();

    fillForm();

    fireEvent.click(getSubmitButton());

    await waitFor(() => {
      expect(apiMock.resetPassword).toHaveBeenCalledWith(
        {
          token: validToken,
          password: validPassword,
          confirmPassword: validPassword,
        },

        expect.objectContaining({
          signal: expect.anything(),
        }),
      );
    });
  });

  it("should render successful password reset", async () => {
    apiMock.resetPassword.mockResolvedValue(resetResponse);

    renderPage();

    fillForm();

    fireEvent.click(getSubmitButton());

    expect(await screen.findByText("Mật khẩu đã được thay đổi")).toBeTruthy();

    expect(
      screen.getByRole("link", {
        name: "Đăng nhập ngay",
      }),
    ).toBeTruthy();
  });

  it("should handle expired or used reset token", async () => {
    apiMock.resetPassword.mockRejectedValue(
      createApiError(400, "INVALID_TOKEN"),
    );

    renderPage();

    fillForm();

    fireEvent.click(getSubmitButton());

    expect(
      await screen.findByRole("link", {
        name: "Yêu cầu liên kết mới",
      }),
    ).toBeTruthy();
  });

  it("should handle rate limiting", async () => {
    apiMock.resetPassword.mockRejectedValue(
      createApiError(429, "RATE_LIMIT_EXCEEDED"),
    );

    renderPage();

    fillForm();

    fireEvent.click(getSubmitButton());

    const button = await screen.findByRole("button", {
      name: /Thử lại sau/,
    });

    expect((button as HTMLButtonElement).disabled).toBe(true);
  });

  it("should display csrf error", async () => {
    apiMock.resetPassword.mockRejectedValue(
      createApiError(403, "INVALID_CSRF_TOKEN"),
    );

    renderPage();

    fillForm();

    fireEvent.click(getSubmitButton());

    expect(
      await screen.findByText("Phiên yêu cầu không hợp lệ. Vui lòng thử lại."),
    ).toBeTruthy();
  });

  it("should disable submit while resetting password", async () => {
    apiMock.resetPassword.mockImplementation(() => new Promise(() => {}));

    renderPage();

    fillForm();

    fireEvent.click(getSubmitButton());

    const button = await screen.findByRole("button", {
      name: "Đang đặt lại mật khẩu...",
    });

    expect((button as HTMLButtonElement).disabled).toBe(true);

    expect(apiMock.resetPassword).toHaveBeenCalledTimes(1);
  });

  it("should abort pending request on unmount", async () => {
    apiMock.resetPassword.mockImplementation(() => new Promise(() => {}));

    const page = renderPage();

    fillForm();

    fireEvent.click(getSubmitButton());

    await waitFor(() => {
      expect(apiMock.resetPassword).toHaveBeenCalledTimes(1);
    });

    const signal = apiMock.resetPassword.mock.calls[0][1].signal;

    page.unmount();

    expect(signal.aborted).toBe(true);
  });
});

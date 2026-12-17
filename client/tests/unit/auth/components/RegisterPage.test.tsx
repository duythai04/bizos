// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";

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

import { RegisterPage } from "../../../../src/features/core/auth/pages/RegisterPage";

import type { RegisterResponse } from "../../../../src/features/core/auth/types";

const { registerMock } = vi.hoisted(() => ({
  registerMock: vi.fn(),
}));

vi.mock("../../../../src/features/core/auth/api", () => ({
  authApi: {
    register: registerMock,
  },
}));

const registeredUser: RegisterResponse = {
  publicId: "550e8400-e29b-41d4-a716-446655440000",

  fullName: "Test User",
  email: "register.test@bizos.local",
  status: "PENDING_VERIFICATION",
  emailVerified: false,
  createdAt: "2026-12-17T15:00:00Z",
};

beforeEach(() => {
  registerMock.mockReset();
});

afterEach(cleanup);

function renderPage() {
  return render(
    <MemoryRouter>
      <RegisterPage />
    </MemoryRouter>,
  );
}

function fillValidForm() {
  fireEvent.change(screen.getByLabelText(/^Họ và tên\s*\*?$/), {
    target: {
      value: "  Test User  ",
    },
  });

  fireEvent.change(screen.getByLabelText(/^Địa chỉ email\s*\*?$/), {
    target: {
      value: "REGISTER.TEST@BIZOS.LOCAL",
    },
  });

  fireEvent.change(screen.getByLabelText(/^Mật khẩu\s*\*?$/), {
    target: {
      value: "TestPassword123!",
    },
  });

  fireEvent.change(screen.getByLabelText(/^Xác nhận mật khẩu\s*\*?$/), {
    target: {
      value: "TestPassword123!",
    },
  });
}

function submitForm() {
  fireEvent.click(
    screen.getByRole("button", {
      name: "Tạo tài khoản",
    }),
  );
}

describe("RegisterPage", () => {
  it("should render registration fields", () => {
    renderPage();

    expect(screen.getByLabelText(/^Họ và tên\s*\*?$/)).toBeInTheDocument();

    expect(screen.getByLabelText(/^Địa chỉ email\s*\*?$/)).toBeInTheDocument();

    expect(screen.getByLabelText(/^Mật khẩu\s*\*?$/)).toBeInTheDocument();

    expect(
      screen.getByLabelText(/^Xác nhận mật khẩu\s*\*?$/),
    ).toBeInTheDocument();
  });

  it("should reject empty form", async () => {
    renderPage();

    submitForm();

    expect(
      await screen.findByText("Vui lòng nhập họ và tên."),
    ).toBeInTheDocument();

    expect(registerMock).not.toHaveBeenCalled();
  });

  it("should reject mismatched passwords", async () => {
    renderPage();

    fillValidForm();

    fireEvent.change(screen.getByLabelText(/^Xác nhận mật khẩu\s*\*?$/), {
      target: {
        value: "DifferentPassword123!",
      },
    });

    submitForm();

    expect(
      await screen.findByText("Mật khẩu xác nhận không khớp."),
    ).toBeInTheDocument();

    expect(registerMock).not.toHaveBeenCalled();
  });

  it("should submit normalized registration data", async () => {
    registerMock.mockResolvedValue(registeredUser);

    renderPage();

    fillValidForm();
    submitForm();

    await waitFor(() => {
      expect(registerMock).toHaveBeenCalledWith(
        {
          fullName: "Test User",
          email: "register.test@bizos.local",
          password: "TestPassword123!",
          confirmPassword: "TestPassword123!",
        },
        {
          signal: expect.any(AbortSignal),
        },
      );
    });
  });

  it("should render registration success", async () => {
    registerMock.mockResolvedValue(registeredUser);

    renderPage();

    fillValidForm();
    submitForm();

    expect(
      await screen.findByRole("heading", {
        name: "Tạo tài khoản thành công!",
      }),
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("form", {
        name: "Biểu mẫu đăng ký",
      }),
    ).not.toBeInTheDocument();
  });

  it("should display duplicate email error", async () => {
    registerMock.mockRejectedValue(
      new ApiError({
        kind: "http",
        status: 409,
        code: "EMAIL_ALREADY_EXISTS",
        message: "Duplicate email",
      }),
    );

    renderPage();

    fillValidForm();
    submitForm();

    expect(
      await screen.findByText("Địa chỉ email này đã được đăng ký."),
    ).toBeInTheDocument();
  });

  it("should display rate limit error", async () => {
    registerMock.mockRejectedValue(
      new ApiError({
        kind: "http",
        status: 429,
        code: "TOO_MANY_ATTEMPTS",
        message: "Rate limited",
        retryAfterSeconds: 60,
      }),
    );

    renderPage();

    fillValidForm();
    submitForm();

    expect(
      await screen.findByText(/Vui lòng thử lại sau 60 giây/),
    ).toBeInTheDocument();
  });

  it("should display network error", async () => {
    registerMock.mockRejectedValue(
      new ApiError({
        kind: "network",
        code: "NETWORK_ERROR",
        message: "Network error",
      }),
    );

    renderPage();

    fillValidForm();
    submitForm();

    expect(
      await screen.findByText(/kiểm tra kết nối mạng/),
    ).toBeInTheDocument();
  });

  it("should display backend validation errors", async () => {
    registerMock.mockRejectedValue(
      new ApiError({
        kind: "http",
        status: 400,
        code: "VALIDATION_ERROR",
        message: "Validation failed",
        errors: [
          {
            field: "fullName",
            message: "Invalid name",
          },
        ],
      }),
    );

    renderPage();

    fillValidForm();
    submitForm();

    expect(
      await screen.findByText("Họ và tên không hợp lệ."),
    ).toBeInTheDocument();
  });

  it("should disable submit while registering", async () => {
    let resolveRequest: (value: RegisterResponse) => void = () => undefined;

    registerMock.mockImplementation(
      () =>
        new Promise<RegisterResponse>((resolve) => {
          resolveRequest = resolve;
        }),
    );

    renderPage();

    fillValidForm();
    submitForm();

    const loadingButton = await screen.findByRole("button", {
      name: "Đang tạo tài khoản...",
    });

    expect(loadingButton).toBeDisabled();

    fireEvent.click(loadingButton);

    expect(registerMock).toHaveBeenCalledTimes(1);

    resolveRequest(registeredUser);

    expect(
      await screen.findByRole("heading", {
        name: "Tạo tài khoản thành công!",
      }),
    ).toBeInTheDocument();
  });

  it("should abort pending request on unmount", async () => {
    registerMock.mockImplementation(() => new Promise(() => undefined));

    const { unmount } = renderPage();

    fillValidForm();
    submitForm();

    await waitFor(() => {
      expect(registerMock).toHaveBeenCalledTimes(1);
    });

    const signal = registerMock.mock.calls[0][1].signal;

    unmount();

    expect(signal.aborted).toBe(true);
  });
});

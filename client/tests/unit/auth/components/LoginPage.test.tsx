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

import { LoginPage } from "../../../../src/features/core/auth/pages/LoginPage";

import { authStore } from "../../../../src/features/core/auth/stores/auth.store";

const apiMock = vi.hoisted(() => ({
  login: vi.fn(),
  logout: vi.fn(),
}));

vi.mock("@/features/core/auth/api/auth.api", () => ({
  authApi: apiMock,
}));

const loginResponse = {
  accessToken: "header.payload.signature",
  tokenType: "Bearer",
  expiresIn: 900,

  user: {
    publicId: "550e8400-e29b-41d4-a716-446655440000",
    fullName: "BizOS Test Owner",
    email: "login.test@bizos.local",
    avatarUrl: null,
    status: "ACTIVE",
    emailVerified: true,
  },

  session: {
    publicId: "550e8400-e29b-41d4-a716-446655440001",
    expiresAt: "2030-01-01T00:00:00Z",
  },
};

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
      <LoginPage />
    </MemoryRouter>,
  );
}

function getEmailInput() {
  return screen.getByLabelText(/^Địa chỉ email\s*\*?$/);
}

function getPasswordInput() {
  return screen.getByLabelText(/^Mật khẩu\s*\*?$/);
}

function getSubmitButton() {
  return screen.getByRole("button", {
    name: /^Đăng nhập$/,
  });
}

function fillForm(
  email = "login.test@bizos.local",
  password = "ValidTestPassword123!",
) {
  fireEvent.change(getEmailInput(), {
    target: { value: email },
  });

  fireEvent.change(getPasswordInput(), {
    target: { value: password },
  });
}

describe("LoginPage", () => {
  beforeEach(() => {
    vi.resetAllMocks();

    authStore.clearSession("manual");
  });

  afterEach(() => {
    cleanup();

    authStore.clearSession("manual");
  });

  it("should render login fields", () => {
    renderPage();

    expect(getEmailInput()).toBeTruthy();
    expect(getPasswordInput()).toBeTruthy();
    expect(getSubmitButton()).toBeTruthy();
  });

  it("should reject empty form", async () => {
    renderPage();

    fireEvent.click(getSubmitButton());

    await waitFor(() => {
      expect(screen.getAllByRole("alert").length).toBeGreaterThan(0);
    });

    expect(apiMock.login).not.toHaveBeenCalled();
  });

  it("should reject invalid email", async () => {
    renderPage();

    fillForm("invalid-email");

    fireEvent.click(getSubmitButton());

    await waitFor(() => {
      expect(screen.getAllByRole("alert").length).toBeGreaterThan(0);
    });

    expect(apiMock.login).not.toHaveBeenCalled();
  });

  it("should submit valid login data", async () => {
    apiMock.login.mockResolvedValue(loginResponse);

    renderPage();

    fillForm();

    fireEvent.click(getSubmitButton());

    await waitFor(() => {
      expect(apiMock.login).toHaveBeenCalledWith(
        {
          email: "login.test@bizos.local",
          password: "ValidTestPassword123!",
        },
        expect.objectContaining({
          signal: expect.anything(),
        }),
      );
    });
  });

  it("should display successful login", async () => {
    apiMock.login.mockResolvedValue(loginResponse);

    renderPage();

    fillForm();

    fireEvent.click(getSubmitButton());

    expect(await screen.findByText("Xin chào, BizOS Test Owner")).toBeTruthy();

    expect(authStore.getSession()?.response.accessToken).toBe(
      "header.payload.signature",
    );
  });

  it("should display invalid credentials error", async () => {
    apiMock.login.mockRejectedValue(createApiError(401, "INVALID_CREDENTIALS"));

    renderPage();

    fillForm();

    fireEvent.click(getSubmitButton());

    expect(
      await screen.findByText("Email hoặc mật khẩu không chính xác."),
    ).toBeTruthy();

    expect(authStore.getSession()).toBeNull();
  });

  it("should display unverified email error", async () => {
    apiMock.login.mockRejectedValue(createApiError(403, "EMAIL_NOT_VERIFIED"));

    renderPage();

    fillForm();

    fireEvent.click(getSubmitButton());

    expect(
      await screen.findByText(/Tài khoản chưa được xác thực email/),
    ).toBeTruthy();

    expect(authStore.getSession()).toBeNull();
  });

  it("should disable submission after rate limit", async () => {
    apiMock.login.mockRejectedValue(createApiError(429, "RATE_LIMIT_EXCEEDED"));

    renderPage();

    fillForm();

    fireEvent.click(getSubmitButton());

    const button = await screen.findByRole("button", {
      name: /Thử lại sau/,
    });

    expect((button as HTMLButtonElement).disabled).toBe(true);
  });

  it("should disable submit while logging in", async () => {
    apiMock.login.mockImplementation(() => new Promise(() => {}));

    renderPage();

    fillForm();

    fireEvent.click(getSubmitButton());

    const button = await screen.findByRole("button", {
      name: "Đang đăng nhập...",
    });

    expect((button as HTMLButtonElement).disabled).toBe(true);

    expect(apiMock.login).toHaveBeenCalledTimes(1);
  });

  it("should logout and clear login session", async () => {
    apiMock.login.mockResolvedValue(loginResponse);

    apiMock.logout.mockResolvedValue({
      loggedOut: true,
    });

    renderPage();

    fillForm();

    fireEvent.click(getSubmitButton());

    const logoutButton = await screen.findByRole("button", {
      name: "Đăng xuất",
    });

    fireEvent.click(logoutButton);

    await waitFor(() => {
      expect(apiMock.logout).toHaveBeenCalledWith(
        loginResponse.accessToken,
        expect.objectContaining({
          signal: expect.anything(),
        }),
      );

      expect(authStore.getSession()).toBeNull();
    });

    expect(getEmailInput()).toBeTruthy();
  });

  it("should abort pending request on unmount", async () => {
    apiMock.login.mockImplementation(() => new Promise(() => {}));

    const page = renderPage();

    fillForm();

    fireEvent.click(getSubmitButton());

    await waitFor(() => {
      expect(apiMock.login).toHaveBeenCalledTimes(1);
    });

    const signal = apiMock.login.mock.calls[0][1].signal;

    page.unmount();

    expect(signal.aborted).toBe(true);
  });
});

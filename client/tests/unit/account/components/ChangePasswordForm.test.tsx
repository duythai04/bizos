// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";

import { authStore } from "../../../../src/features/core/auth/stores/auth.store";

import { ChangePasswordForm } from "../../../../src/features/core/account/components/ChangePasswordForm";

import type { ChangePasswordResult } from "../../../../src/features/core/account/types/change-password.types";

import { deferred, loginFixture } from "../fixtures/user-profile.fixture";

const serviceMock = vi.hoisted(() => ({
  changePassword: vi.fn(),
}));

vi.mock(
  "../../../../src/features/core/account/services/change-password.service",
  () => ({
    changePasswordService: serviceMock,
  }),
);

const validRequest = {
  currentPassword: "CurrentTestPassword123!",

  newPassword: "NewTestPassword123!",

  confirmPassword: "NewTestPassword123!",
};

const successResult: ChangePasswordResult = {
  status: "success",

  data: {
    passwordChanged: true,

    revokedSessions: 2,

    reauthenticationRequired: true,
  },
};

const invalidCurrentPasswordResult: ChangePasswordResult = {
  status: "failed",

  error: {
    kind: "invalid-current-password",

    message: "Không thể xác minh mật khẩu hiện tại.",

    fieldErrors: {
      currentPassword: "Mật khẩu hiện tại không chính xác.",
    },

    outcome: "rejected",

    retryAfterSeconds: 0,
  },
};

const rateLimitResult: ChangePasswordResult = {
  status: "failed",

  error: {
    kind: "rate-limit",

    message: "Bạn đã gửi quá nhiều yêu cầu.",

    fieldErrors: {},

    outcome: "rejected",

    retryAfterSeconds: 120,
  },
};

function getFields() {
  return {
    currentPassword: screen.getByLabelText(
      /^Mật khẩu hiện tại/,
    ) as HTMLInputElement,

    newPassword: screen.getByLabelText(/^Mật khẩu mới/) as HTMLInputElement,

    confirmPassword: screen.getByLabelText(
      /^Xác nhận mật khẩu mới/,
    ) as HTMLInputElement,
  };
}

function fillForm(overrides: Partial<typeof validRequest> = {}) {
  const values = {
    ...validRequest,

    ...overrides,
  };

  const fields = getFields();

  fireEvent.change(fields.currentPassword, {
    target: {
      value: values.currentPassword,
    },
  });

  fireEvent.change(fields.newPassword, {
    target: {
      value: values.newPassword,
    },
  });

  fireEvent.change(fields.confirmPassword, {
    target: {
      value: values.confirmPassword,
    },
  });

  return fields;
}

describe("ChangePasswordForm", () => {
  function setup() {
    const onCancel = vi.fn();

    render(<ChangePasswordForm onCancel={onCancel} />);

    return {
      onCancel,

      ...getFields(),

      submitButton: screen.getByRole("button", {
        name: "Đổi mật khẩu",
      }) as HTMLButtonElement,

      cancelButton: screen.getByRole("button", {
        name: "Hủy thay đổi",
      }) as HTMLButtonElement,
    };
  }

  beforeEach(() => {
    serviceMock.changePassword.mockReset();

    serviceMock.changePassword.mockResolvedValue(successResult);

    authStore.setAuthenticated(loginFixture);
  });

  afterEach(() => {
    cleanup();

    authStore.clearSession();

    vi.restoreAllMocks();
  });

  it("should render empty password inputs", () => {
    const {
      currentPassword,

      newPassword,

      confirmPassword,
    } = setup();

    expect(currentPassword.value).toBe("");

    expect(newPassword.value).toBe("");

    expect(confirmPassword.value).toBe("");

    expect(currentPassword.type).toBe("password");

    expect(newPassword.type).toBe("password");

    expect(confirmPassword.type).toBe("password");
  });

  it("should provide appropriate autocomplete attributes", () => {
    const {
      currentPassword,

      newPassword,

      confirmPassword,
    } = setup();

    expect(currentPassword.autocomplete).toBe("current-password");

    expect(newPassword.autocomplete).toBe("new-password");

    expect(confirmPassword.autocomplete).toBe("new-password");
  });

  it("should display the session revocation notice", () => {
    setup();

    expect(screen.getByText("Lưu ý bảo mật")).toBeTruthy();

    expect(screen.getByText(/đăng xuất khỏi tất cả thiết bị/i)).toBeTruthy();
  });

  it("should toggle password visibility independently", () => {
    const {
      currentPassword,

      newPassword,

      confirmPassword,
    } = setup();

    const visibilityButtons = screen.getAllByRole(
      "button",

      {
        name: "Hiện mật khẩu",
      },
    );

    fireEvent.click(visibilityButtons[0]);

    expect(currentPassword.type).toBe("text");

    expect(newPassword.type).toBe("password");

    expect(confirmPassword.type).toBe("password");

    fireEvent.click(
      screen.getByRole("button", {
        name: "Ẩn mật khẩu",
      }),
    );

    expect(currentPassword.type).toBe("password");
  });

  it("should update new password strength", async () => {
    const { newPassword } = setup();

    const meter = screen.getByRole("meter", {
      name: "Độ mạnh mật khẩu",
    });

    expect(meter.getAttribute("aria-valuenow")).toBe("0");

    fireEvent.change(newPassword, {
      target: {
        value: "StrongPassword123!@#",
      },
    });

    await waitFor(() => {
      expect(Number(meter.getAttribute("aria-valuenow"))).toBeGreaterThan(0);
    });
  });

  it("should reject empty password fields", async () => {
    const {
      currentPassword,

      newPassword,

      confirmPassword,

      submitButton,
    } = setup();

    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(currentPassword.getAttribute("aria-invalid")).toBe("true");

      expect(newPassword.getAttribute("aria-invalid")).toBe("true");

      expect(confirmPassword.getAttribute("aria-invalid")).toBe("true");
    });

    expect(serviceMock.changePassword).not.toHaveBeenCalled();
  });

  it("should reject a short new password", async () => {
    const { newPassword, submitButton } = setup();

    fillForm({
      newPassword: "short123",

      confirmPassword: "short123",
    });

    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(newPassword.getAttribute("aria-invalid")).toBe("true");
    });

    expect(serviceMock.changePassword).not.toHaveBeenCalled();
  });

  it("should reject unmatched password confirmation", async () => {
    const {
      confirmPassword,

      submitButton,
    } = setup();

    fillForm({
      confirmPassword: "DifferentPassword123!",
    });

    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(confirmPassword.getAttribute("aria-invalid")).toBe("true");
    });

    expect(serviceMock.changePassword).not.toHaveBeenCalled();
  });

  it("should reject an unchanged password", async () => {
    const { newPassword, submitButton } = setup();

    fillForm({
      newPassword: validRequest.currentPassword,

      confirmPassword: validRequest.currentPassword,
    });

    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(newPassword.getAttribute("aria-invalid")).toBe("true");
    });

    expect(serviceMock.changePassword).not.toHaveBeenCalled();
  });

  it("should submit a valid password change request", async () => {
    const { submitButton } = setup();

    fillForm();

    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(serviceMock.changePassword).toHaveBeenCalledWith(
        validRequest,

        {},
      );
    });

    expect(await screen.findByText("Đổi mật khẩu thành công")).toBeTruthy();
  });

  it("should preserve password whitespace", async () => {
    const { submitButton } = setup();

    const request = {
      currentPassword: "  CurrentPassword123!  ",

      newPassword: "  NewPassword123!  ",

      confirmPassword: "  NewPassword123!  ",
    };

    fillForm(request);

    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(serviceMock.changePassword).toHaveBeenCalledWith(request, {});
    });

    await screen.findByText("Đổi mật khẩu thành công");
  });

  it("should display current password errors from backend", async () => {
    serviceMock.changePassword.mockResolvedValue(invalidCurrentPasswordResult);

    const {
      currentPassword,

      submitButton,
    } = setup();

    fillForm();

    fireEvent.click(submitButton);

    expect(
      await screen.findByText("Mật khẩu hiện tại không chính xác."),
    ).toBeTruthy();

    expect(currentPassword.getAttribute("aria-invalid")).toBe("true");
  });

  it("should disable form actions while submitting", async () => {
    const pending = deferred<ChangePasswordResult>();

    serviceMock.changePassword.mockReturnValue(pending.promise);

    const {
      currentPassword,

      newPassword,

      confirmPassword,

      submitButton,

      cancelButton,
    } = setup();

    fillForm();

    fireEvent.click(submitButton);

    await screen.findByRole("button", {
      name: "Đang đổi mật khẩu...",
    });

    expect(submitButton.disabled).toBe(true);

    expect(cancelButton.disabled).toBe(true);

    expect(currentPassword.disabled).toBe(true);

    expect(newPassword.disabled).toBe(true);

    expect(confirmPassword.disabled).toBe(true);

    await act(async () => {
      pending.resolve(successResult);
    });

    await screen.findByText("Đổi mật khẩu thành công");
  });

  it("should disable submit while rate limited", async () => {
    serviceMock.changePassword.mockResolvedValue(rateLimitResult);

    const { submitButton } = setup();

    fillForm();

    fireEvent.click(submitButton);

    const retryButton = (await screen.findByRole(
      "button",

      {
        name: /Thử lại sau \d+s/,
      },
    )) as HTMLButtonElement;

    expect(retryButton.disabled).toBe(true);

    expect(screen.getByText("Bạn đã gửi quá nhiều yêu cầu.")).toBeTruthy();
  });

  it("should clear passwords and visibility on cancellation", () => {
    const {
      cancelButton,

      onCancel,
    } = setup();

    fillForm();

    fireEvent.click(
      screen.getAllByRole("button", {
        name: "Hiện mật khẩu",
      })[0],
    );

    fireEvent.click(cancelButton);

    const fields = getFields();

    expect(fields.currentPassword.value).toBe("");

    expect(fields.newPassword.value).toBe("");

    expect(fields.confirmPassword.value).toBe("");

    expect(fields.currentPassword.type).toBe("password");

    expect(onCancel).toHaveBeenCalledTimes(1);

    expect(serviceMock.changePassword).not.toHaveBeenCalled();
  });

  it("should clear password fields when the session changes", () => {
    setup();

    fillForm();

    act(() => {
      authStore.setAuthenticated({
        ...loginFixture,

        session: {
          ...loginFixture.session,

          publicId: "770e8400-e29b-41d4-a716-446655440000",
        },
      });
    });

    const fields = getFields();

    expect(fields.currentPassword.value).toBe("");

    expect(fields.newPassword.value).toBe("");

    expect(fields.confirmPassword.value).toBe("");
  });

  it("should disable submission during token refresh", () => {
    const { submitButton } = setup();

    act(() => {
      authStore.beginRefresh();
    });

    expect(submitButton.disabled).toBe(true);
  });

  it("should remove password inputs after confirmed password change", async () => {
    serviceMock.changePassword.mockImplementation(async () => {
      authStore.clearSession("password-changed");

      return successResult;
    });

    const { submitButton } = setup();

    fillForm();

    fireEvent.click(submitButton);

    expect(await screen.findByText("Đổi mật khẩu thành công")).toBeTruthy();

    expect(screen.queryByLabelText(/^Mật khẩu hiện tại/)).toBeNull();

    expect(screen.queryByLabelText(/^Mật khẩu mới/)).toBeNull();

    expect(authStore.getAccessToken()).toBeNull();
  });

  it("should require reauthentication after an uncertain outcome", async () => {
    serviceMock.changePassword.mockImplementation(async () => {
      authStore.clearSession("password-change-uncertain");

      const result: ChangePasswordResult = {
        status: "failed",

        error: {
          kind: "network",

          message: "Mất kết nối",

          fieldErrors: {},

          outcome: "unknown",

          retryAfterSeconds: 0,
        },
      };

      return result;
    });

    const { submitButton } = setup();

    fillForm();

    fireEvent.click(submitButton);

    expect(
      await screen.findByText("Chưa xác định được kết quả đổi mật khẩu"),
    ).toBeTruthy();

    expect(
      screen.queryByRole("button", {
        name: "Đổi mật khẩu",
      }),
    ).toBeNull();

    expect(screen.queryByLabelText(/^Mật khẩu hiện tại/)).toBeNull();
  });

  it("should not render password fields without a session", () => {
    authStore.clearSession();

    render(<ChangePasswordForm />);

    expect(
      screen.queryByRole("form", {
        name: "Đổi mật khẩu",
      }),
    ).toBeNull();

    expect(screen.queryByLabelText(/^Mật khẩu hiện tại/)).toBeNull();
  });
});

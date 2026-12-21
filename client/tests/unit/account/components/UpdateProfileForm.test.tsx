// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";

import { authStore } from "../../../../src/features/core/auth/stores/auth.store";

import { UpdateProfileForm } from "../../../../src/features/core/account/components/UpdateProfileForm";

import {
  deferred,
  loginFixture,
  profileFixture,
} from "../fixtures/user-profile.fixture";

import type { UpdateProfileResult } from "../../../../src/features/core/account/types/update-profile.types";

const serviceMock = vi.hoisted(() => ({
  updateProfile: vi.fn(),
}));

vi.mock(
  "../../../../src/features/core/account/services/update-profile.service",
  () => ({
    updateProfileService: serviceMock,
  }),
);

describe("UpdateProfileForm", () => {
  const updatedProfile = {
    ...profileFixture,

    fullName: "Nguyễn Văn BizOS",

    phoneNumber: "0912345678",
  };

  const successResult: UpdateProfileResult = {
    status: "success",

    profile: updatedProfile,
  };

  function setup(profile = profileFixture) {
    const onUpdated = vi.fn();

    const onCancel = vi.fn();

    render(
      <UpdateProfileForm
        profile={profile}
        onUpdated={onUpdated}
        onCancel={onCancel}
      />,
    );

    return {
      onUpdated,

      onCancel,

      fullName: screen.getByLabelText(/Họ và tên/i) as HTMLInputElement,

      phoneNumber: screen.getByLabelText(/Số điện thoại/i) as HTMLInputElement,

      saveButton: screen.getByRole("button", {
        name: "Lưu thay đổi",
      }) as HTMLButtonElement,

      cancelButton: screen.getByRole("button", {
        name: "Hủy thay đổi",
      }) as HTMLButtonElement,
    };
  }

  beforeEach(() => {
    serviceMock.updateProfile.mockReset();

    serviceMock.updateProfile.mockResolvedValue(successResult);

    authStore.setAuthenticated(loginFixture);
  });

  afterEach(() => {
    cleanup();

    authStore.clearSession();

    vi.restoreAllMocks();
  });

  it("should render existing profile information", () => {
    const {
      fullName,

      phoneNumber,
    } = setup();

    expect(fullName.value).toBe(profileFixture.fullName);

    expect(phoneNumber.value).toBe(profileFixture.phoneNumber ?? "");
  });

  it("should disable save when profile is unchanged", () => {
    const { saveButton } = setup();

    expect(saveButton.disabled).toBe(true);
  });

  it("should enable save after editing", async () => {
    const {
      fullName,

      saveButton,
    } = setup();

    fireEvent.change(fullName, {
      target: {
        value: updatedProfile.fullName,
      },
    });

    await waitFor(() => {
      expect(saveButton.disabled).toBe(false);
    });
  });

  it("should reject empty full name", async () => {
    const {
      fullName,

      saveButton,
    } = setup();

    fireEvent.change(fullName, {
      target: {
        value: "",
      },
    });

    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(fullName.getAttribute("aria-invalid")).toBe("true");
    });

    expect(serviceMock.updateProfile).not.toHaveBeenCalled();
  });

  it("should reject an invalid phone number", async () => {
    const {
      phoneNumber,

      saveButton,
    } = setup();

    fireEvent.change(phoneNumber, {
      target: {
        value: "invalid-phone",
      },
    });

    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(phoneNumber.getAttribute("aria-invalid")).toBe("true");
    });

    expect(serviceMock.updateProfile).not.toHaveBeenCalled();
  });

  it("should submit updated profile values", async () => {
    const {
      fullName,

      phoneNumber,

      saveButton,
    } = setup();

    fireEvent.change(fullName, {
      target: {
        value: updatedProfile.fullName,
      },
    });

    fireEvent.change(phoneNumber, {
      target: {
        value: updatedProfile.phoneNumber,
      },
    });

    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(serviceMock.updateProfile).toHaveBeenCalledWith({
        fullName: updatedProfile.fullName,

        phoneNumber: updatedProfile.phoneNumber,
      });
    });
  });

  it("should normalize empty phone number to null", async () => {
    const profile = {
      ...profileFixture,

      phoneNumber: "0912345678",
    };

    serviceMock.updateProfile.mockResolvedValue({
      status: "success",

      profile: {
        ...profile,

        phoneNumber: null,
      },
    });

    const {
      phoneNumber,

      saveButton,
    } = setup(profile);

    fireEvent.change(phoneNumber, {
      target: {
        value: "",
      },
    });

    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(serviceMock.updateProfile).toHaveBeenCalledWith({
        fullName: profile.fullName,

        phoneNumber: null,
      });
    });
  });

  it("should notify parent after successful update", async () => {
    const {
      fullName,

      phoneNumber,

      saveButton,

      onUpdated,
    } = setup();

    fireEvent.change(fullName, {
      target: {
        value: updatedProfile.fullName,
      },
    });

    fireEvent.change(phoneNumber, {
      target: {
        value: updatedProfile.phoneNumber,
      },
    });

    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(onUpdated).toHaveBeenCalledWith(updatedProfile);
    });

    expect(screen.getByText("Cập nhật thành công")).toBeTruthy();

    expect(saveButton.disabled).toBe(true);
  });

  it("should disable form actions while submitting", async () => {
    const response = deferred<UpdateProfileResult>();

    serviceMock.updateProfile.mockReturnValue(response.promise);

    const {
      fullName,

      saveButton,

      cancelButton,
    } = setup();

    fireEvent.change(fullName, {
      target: {
        value: updatedProfile.fullName,
      },
    });

    fireEvent.click(saveButton);

    await screen.findByText("Đang lưu...");

    expect(saveButton.disabled).toBe(true);

    expect(cancelButton.disabled).toBe(true);

    expect(fullName.readOnly).toBe(true);

    response.resolve(successResult);

    await screen.findByText("Cập nhật thành công");
  });

  it("should display backend field validation errors", async () => {
    serviceMock.updateProfile.mockResolvedValue({
      status: "failed",

      error: {
        kind: "validation",

        message: "Thông tin chưa hợp lệ",

        outcome: "rejected",

        fieldErrors: {
          fullName: "Họ tên bị từ chối",
        },
      },
    });

    const {
      fullName,

      saveButton,
    } = setup();

    fireEvent.change(fullName, {
      target: {
        value: updatedProfile.fullName,
      },
    });

    fireEvent.click(saveButton);

    expect(await screen.findByText("Họ tên bị từ chối")).toBeTruthy();

    expect(fullName.getAttribute("aria-invalid")).toBe("true");
  });

  it("should require reload after uncertain update", async () => {
    serviceMock.updateProfile.mockResolvedValue({
      status: "failed",

      error: {
        kind: "network",

        message: "Mất kết nối",

        outcome: "unknown",

        fieldErrors: {},
      },
    });

    const {
      fullName,

      saveButton,
    } = setup();

    fireEvent.change(fullName, {
      target: {
        value: updatedProfile.fullName,
      },
    });

    fireEvent.click(saveButton);

    expect(
      await screen.findByRole("button", {
        name: "Tải lại hồ sơ",
      }),
    ).toBeTruthy();

    expect(
      screen.queryByRole("button", {
        name: "Lưu thay đổi",
      }),
    ).toBeNull();

    expect(fullName.readOnly).toBe(true);
  });

  it("should cancel profile editing", () => {
    const {
      fullName,

      cancelButton,

      onCancel,
    } = setup();

    fireEvent.change(fullName, {
      target: {
        value: updatedProfile.fullName,
      },
    });

    fireEvent.click(cancelButton);

    expect(onCancel).toHaveBeenCalledTimes(1);

    expect(serviceMock.updateProfile).not.toHaveBeenCalled();
  });
});

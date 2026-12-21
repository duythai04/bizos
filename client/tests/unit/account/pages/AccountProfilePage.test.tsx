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

import { AccountProfilePage } from "../../../../src/features/core/account/pages/AccountProfilePage";

import { loginFixture, profileFixture } from "../fixtures/user-profile.fixture";

const serviceMock = vi.hoisted(() => ({
  loadProfile: vi.fn(),

  updateProfile: vi.fn(),
}));

vi.mock(
  "../../../../src/features/core/account/services/user-profile.service",

  () => ({
    userProfileService: {
      loadProfile: serviceMock.loadProfile,
    },
  }),
);

vi.mock(
  "../../../../src/features/core/account/services/update-profile.service",

  () => ({
    updateProfileService: {
      updateProfile: serviceMock.updateProfile,
    },
  }),
);

describe("AccountProfilePage integration", () => {
  const updatedProfile = {
    ...profileFixture,

    fullName: "Nguyễn Văn BizOS",

    phoneNumber: "0912345678",
  };

  async function setup() {
    const view = render(<AccountProfilePage />);

    await screen.findByRole("button", {
      name: "Chỉnh sửa thông tin",
    });

    return view;
  }

  function openEditor() {
    fireEvent.click(
      screen.getByRole("button", {
        name: "Chỉnh sửa thông tin",
      }),
    );
  }

  function changeProfile() {
    fireEvent.change(
      screen.getByLabelText(/Họ và tên/i),

      {
        target: {
          value: updatedProfile.fullName,
        },
      },
    );

    fireEvent.change(
      screen.getByLabelText(/Số điện thoại/i),

      {
        target: {
          value: updatedProfile.phoneNumber,
        },
      },
    );
  }

  function saveProfile() {
    fireEvent.click(
      screen.getByRole("button", {
        name: "Lưu thay đổi",
      }),
    );
  }

  beforeEach(() => {
    serviceMock.loadProfile.mockReset();

    serviceMock.updateProfile.mockReset();

    serviceMock.loadProfile.mockResolvedValue({
      status: "success",

      profile: profileFixture,
    });

    serviceMock.updateProfile.mockResolvedValue({
      status: "success",

      profile: updatedProfile,
    });

    authStore.setAuthenticated(loginFixture);
  });

  afterEach(() => {
    cleanup();

    authStore.clearSession();

    vi.restoreAllMocks();
  });

  it("should render profile in read-only mode", async () => {
    await setup();

    expect(
      screen.getByRole("heading", {
        name: "Hồ sơ cá nhân",
      }),
    ).toBeTruthy();

    expect(screen.getAllByText(profileFixture.fullName).length).toBeGreaterThan(
      0,
    );

    expect(
      screen.queryByRole("button", {
        name: "Lưu thay đổi",
      }),
    ).toBeNull();
  });

  it("should switch to profile editing mode", async () => {
    await setup();

    openEditor();

    expect(
      screen.getByRole("heading", {
        name: "Chỉnh sửa thông tin cá nhân",
      }),
    ).toBeTruthy();

    const fullName = screen.getByLabelText(/Họ và tên/i) as HTMLInputElement;

    expect(fullName.value).toBe(profileFixture.fullName);
  });

  it("should disable profile reload while editing", async () => {
    await setup();

    openEditor();

    const reloadButton = screen.getByRole(
      "button",

      {
        name: "Tải lại",
      },
    ) as HTMLButtonElement;

    expect(reloadButton.disabled).toBe(true);
  });

  it("should cancel editing without updating profile", async () => {
    await setup();

    openEditor();

    changeProfile();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Hủy thay đổi",
      }),
    );

    expect(
      screen.getByRole("button", {
        name: "Chỉnh sửa thông tin",
      }),
    ).toBeTruthy();

    expect(screen.getAllByText(profileFixture.fullName).length).toBeGreaterThan(
      0,
    );

    expect(serviceMock.updateProfile).not.toHaveBeenCalled();
  });

  it("should synchronize updated profile and close editor", async () => {
    await setup();

    openEditor();

    changeProfile();

    saveProfile();

    await waitFor(() => {
      expect(
        screen.getAllByText(updatedProfile.fullName).length,
      ).toBeGreaterThan(0);
    });

    expect(
      screen.getByText("Cập nhật thông tin cá nhân thành công."),
    ).toBeTruthy();

    expect(
      screen.queryByRole("button", {
        name: "Lưu thay đổi",
      }),
    ).toBeNull();

    expect(serviceMock.updateProfile).toHaveBeenCalledWith({
      fullName: updatedProfile.fullName,

      phoneNumber: updatedProfile.phoneNumber,
    });

    expect(serviceMock.loadProfile).toHaveBeenCalledTimes(1);
  });

  it("should preserve editing mode after rejected update", async () => {
    serviceMock.updateProfile.mockResolvedValue({
      status: "failed",

      error: {
        kind: "validation",

        message: "Thông tin cập nhật chưa hợp lệ.",

        outcome: "rejected",

        fieldErrors: {
          phoneNumber: "Số điện thoại bị từ chối",
        },
      },
    });

    await setup();

    openEditor();

    changeProfile();

    saveProfile();

    expect(await screen.findByText("Số điện thoại bị từ chối")).toBeTruthy();

    expect(
      screen.getByRole("button", {
        name: "Lưu thay đổi",
      }),
    ).toBeTruthy();

    expect(
      screen.queryByText("Cập nhật thông tin cá nhân thành công."),
    ).toBeNull();
  });

  it("should reload profile after an uncertain update", async () => {
    serviceMock.loadProfile.mockResolvedValueOnce({
      status: "success",

      profile: profileFixture,
    });

    await setup();

    serviceMock.loadProfile.mockResolvedValue({
      status: "success",

      profile: updatedProfile,
    });

    serviceMock.updateProfile.mockResolvedValue({
      status: "failed",

      error: {
        kind: "network",

        message: "Mất kết nối.",

        outcome: "unknown",

        fieldErrors: {},
      },
    });

    openEditor();

    changeProfile();

    saveProfile();

    const reloadButton = await screen.findByRole(
      "button",

      {
        name: "Tải lại hồ sơ",
      },
    );

    fireEvent.click(reloadButton);

    await waitFor(() => {
      expect(serviceMock.loadProfile).toHaveBeenCalledTimes(2);
    });

    await waitFor(() => {
      expect(
        screen.getAllByText(updatedProfile.fullName).length,
      ).toBeGreaterThan(0);
    });

    expect(serviceMock.updateProfile).toHaveBeenCalledTimes(1);

    expect(
      screen.queryByRole("button", {
        name: "Lưu thay đổi",
      }),
    ).toBeNull();
  });

  it("should remove profile editor after logout", async () => {
    await setup();

    openEditor();

    act(() => {
      authStore.clearSession("logout");
    });

    expect(
      screen.queryByRole("button", {
        name: "Lưu thay đổi",
      }),
    ).toBeNull();

    expect(screen.queryByText(profileFixture.fullName)).toBeNull();
  });
});

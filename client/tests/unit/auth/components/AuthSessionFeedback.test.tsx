// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";

import { cleanup, render, screen } from "@testing-library/react";

import { AuthSessionFeedback } from "../../../../src/features/core/auth/components/AuthSessionFeedback";

import { PasswordChangeLoginNotice } from "../../../../src/features/core/auth/components/PasswordChangeLoginNotice";

describe("authentication feedback components", () => {
  afterEach(() => {
    cleanup();
  });

  it("should display successful logout message", () => {
    render(
      <AuthSessionFeedback
        state={{
          status: "anonymous",

          session: null,

          reason: "logout",
        }}
      />,
    );

    expect(screen.getByRole("status").textContent).toBe(
      "Bạn đã đăng xuất thành công.",
    );
  });

  it("should display expired session as an alert", () => {
    render(
      <AuthSessionFeedback
        state={{
          status: "anonymous",

          session: null,

          reason: "expired",
        }}
      />,
    );

    expect(screen.getByRole("alert").textContent).toBe(
      "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
    );
  });

  it("should not display a warning for unauthenticated visitors", () => {
    const { container } = render(
      <AuthSessionFeedback
        state={{
          status: "anonymous",

          session: null,

          reason: "no-session",
        }}
      />,
    );

    expect(container.innerHTML).toBe("");
  });

  it("should display password change success exactly once", () => {
    render(
      <>
        <AuthSessionFeedback
          state={{
            status: "anonymous",

            session: null,

            reason: "password-changed",
          }}
        />

        <PasswordChangeLoginNotice reason="password-changed" />
      </>,
    );

    expect(screen.getAllByText("Đổi mật khẩu thành công")).toHaveLength(1);

    expect(screen.getAllByRole("status")).toHaveLength(1);
  });

  it("should not display success for uncertain password change", () => {
    render(
      <>
        <AuthSessionFeedback
          state={{
            status: "anonymous",

            session: null,

            reason: "password-change-uncertain",
          }}
        />

        <PasswordChangeLoginNotice reason="password-change-uncertain" />
      </>,
    );

    expect(screen.getByRole("alert")).toBeTruthy();

    expect(
      screen.getByText("Chưa thể xác nhận kết quả đổi mật khẩu"),
    ).toBeTruthy();

    expect(screen.queryByText("Đổi mật khẩu thành công")).toBeNull();
  });
});

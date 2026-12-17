// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";

import { afterEach, describe, expect, it } from "vitest";

import { cleanup, render, screen } from "@testing-library/react";

import { MemoryRouter } from "react-router-dom";

import { RegisterSuccess } from "../../../../src/features/core/auth/components/RegisterSuccess";

afterEach(cleanup);

function renderSuccess() {
  return render(
    <MemoryRouter>
      <RegisterSuccess email="register.test@bizos.local" />
    </MemoryRouter>,
  );
}

describe("RegisterSuccess", () => {
  it("should render success heading", () => {
    renderSuccess();

    expect(
      screen.getByRole("heading", {
        name: "Tạo tài khoản thành công!",
      }),
    ).toBeInTheDocument();
  });

  it("should display registered email", () => {
    renderSuccess();

    expect(screen.getByText("register.test@bizos.local")).toBeInTheDocument();
  });

  it("should provide login navigation", () => {
    renderSuccess();

    expect(
      screen.getByRole("link", {
        name: "Đi đến trang đăng nhập",
      }),
    ).toHaveAttribute("href", "/auth/login");
  });

  it("should focus success heading", () => {
    renderSuccess();

    expect(
      screen.getByRole("heading", {
        name: "Tạo tài khoản thành công!",
      }),
    ).toHaveFocus();
  });

  it("should not navigate directly to dashboard", () => {
    renderSuccess();

    expect(
      screen.queryByRole("link", {
        name: /dashboard/i,
      }),
    ).not.toBeInTheDocument();
  });
});

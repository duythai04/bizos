// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";

import { afterEach, describe, expect, it } from "vitest";

import { cleanup, render, screen } from "@testing-library/react";

import { MemoryRouter } from "react-router-dom";

import { AuthLayout } from "../../../../src/features/core/auth/layouts/AuthLayout";

afterEach(cleanup);

function renderLayout() {
  return render(
    <MemoryRouter>
      <AuthLayout title="Đăng nhập" description="Chào mừng bạn đến với BizOS">
        <form aria-label="Biểu mẫu đăng nhập">
          <input aria-label="Email" />
        </form>
      </AuthLayout>
    </MemoryRouter>,
  );
}

describe("AuthLayout", () => {
  it("should render page heading", () => {
    renderLayout();

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Đăng nhập",
      }),
    ).toBeInTheDocument();
  });

  it("should render description", () => {
    renderLayout();

    expect(screen.getByText("Chào mừng bạn đến với BizOS")).toBeInTheDocument();
  });

  it("should render page content", () => {
    renderLayout();

    expect(
      screen.getByRole("form", {
        name: "Biểu mẫu đăng nhập",
      }),
    ).toBeInTheDocument();
  });

  it("should render main landmark", () => {
    renderLayout();

    expect(screen.getByRole("main")).toBeInTheDocument();
  });

  it("should render home navigation", () => {
    renderLayout();

    expect(
      screen.getByRole("link", {
        name: "Trang chủ",
      }),
    ).toHaveAttribute("href", "/");
  });

  it("should render language information", () => {
    renderLayout();

    expect(screen.getByText("Tiếng Việt")).toBeInTheDocument();
  });
});

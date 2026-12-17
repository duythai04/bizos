// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";

import { afterEach, describe, expect, it } from "vitest";

import { cleanup, render, screen } from "@testing-library/react";

import { PasswordStrength } from "../../../../src/features/core/auth/components/PasswordStrength";

afterEach(cleanup);

describe("PasswordStrength", () => {
  it("should render accessible strength meter", () => {
    render(<PasswordStrength password="" />);

    expect(
      screen.getByRole("meter", {
        name: "Độ mạnh mật khẩu",
      }),
    ).toBeInTheDocument();
  });

  it("should show empty password state", () => {
    render(<PasswordStrength password="" />);

    expect(screen.getByText("Chưa nhập mật khẩu")).toBeInTheDocument();
  });

  it("should show invalid password state", () => {
    render(<PasswordStrength password="short" />);

    expect(screen.getByText("Chưa đáp ứng yêu cầu")).toBeInTheDocument();
  });

  it("should update strength when password changes", () => {
    const { rerender } = render(<PasswordStrength password="" />);

    expect(screen.getByRole("meter")).toHaveAttribute("aria-valuenow", "0");

    rerender(<PasswordStrength password="R7!vQ2#kL9@mX4$pN8" />);

    expect(
      Number(screen.getByRole("meter").getAttribute("aria-valuenow")),
    ).toBeGreaterThanOrEqual(4);
  });
});

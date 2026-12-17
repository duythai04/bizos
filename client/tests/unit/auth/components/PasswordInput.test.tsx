// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";

import { afterEach, describe, expect, it } from "vitest";

import { cleanup, render, screen } from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import { PasswordInput } from "../../../../src/features/core/auth/components/PasswordInput";

afterEach(cleanup);

describe("PasswordInput", () => {
  it("should hide password by default", () => {
    render(<PasswordInput aria-label="Mật khẩu" />);

    expect(screen.getByLabelText("Mật khẩu")).toHaveAttribute(
      "type",
      "password",
    );
  });

  it("should show password", async () => {
    const user = userEvent.setup();

    render(<PasswordInput aria-label="Mật khẩu" />);

    await user.click(
      screen.getByRole("button", {
        name: "Hiện mật khẩu",
      }),
    );

    expect(screen.getByLabelText("Mật khẩu")).toHaveAttribute("type", "text");
  });

  it("should hide password again", async () => {
    const user = userEvent.setup();

    render(<PasswordInput aria-label="Mật khẩu" />);

    await user.click(
      screen.getByRole("button", {
        name: "Hiện mật khẩu",
      }),
    );

    await user.click(
      screen.getByRole("button", {
        name: "Ẩn mật khẩu",
      }),
    );

    expect(screen.getByLabelText("Mật khẩu")).toHaveAttribute(
      "type",
      "password",
    );
  });

  it("should preserve password value", async () => {
    const user = userEvent.setup();

    render(<PasswordInput aria-label="Mật khẩu" />);

    const input = screen.getByLabelText("Mật khẩu");

    await user.type(input, "TestPassword123!");

    await user.click(
      screen.getByRole("button", {
        name: "Hiện mật khẩu",
      }),
    );

    expect(input).toHaveValue("TestPassword123!");
  });

  it("should disable input and toggle button", () => {
    render(<PasswordInput aria-label="Mật khẩu" disabled />);

    expect(screen.getByLabelText("Mật khẩu")).toBeDisabled();

    expect(screen.getByRole("button")).toBeDisabled();
  });

  it("should not submit form when toggling", () => {
    render(<PasswordInput aria-label="Mật khẩu" />);

    expect(screen.getByRole("button")).toHaveAttribute("type", "button");
  });

  it("should forward autocomplete attribute", () => {
    render(<PasswordInput aria-label="Mật khẩu" autoComplete="new-password" />);

    expect(screen.getByLabelText("Mật khẩu")).toHaveAttribute(
      "autocomplete",
      "new-password",
    );
  });
});

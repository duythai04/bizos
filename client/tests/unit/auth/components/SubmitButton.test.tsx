// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";

import { afterEach, describe, expect, it, vi } from "vitest";

import { cleanup, render, screen } from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import { SubmitButton } from "../../../../src/features/core/auth/components/SubmitButton";

afterEach(cleanup);

describe("SubmitButton", () => {
  it("should render submit button", () => {
    render(<SubmitButton>Đăng nhập</SubmitButton>);

    expect(screen.getByRole("button")).toHaveAttribute("type", "submit");
  });

  it("should render default content", () => {
    render(<SubmitButton>Đăng nhập</SubmitButton>);

    expect(screen.getByRole("button")).toHaveTextContent("Đăng nhập");
  });

  it("should disable button while loading", () => {
    render(<SubmitButton loading>Đăng nhập</SubmitButton>);

    expect(screen.getByRole("button")).toBeDisabled();
  });

  it("should render custom loading text", () => {
    render(
      <SubmitButton loading loadingText="Đang đăng nhập...">
        Đăng nhập
      </SubmitButton>,
    );

    expect(screen.getByRole("button")).toHaveTextContent("Đang đăng nhập...");
  });

  it("should mark button as busy", () => {
    render(<SubmitButton loading>Đăng nhập</SubmitButton>);

    expect(screen.getByRole("button")).toHaveAttribute("aria-busy", "true");
  });

  it("should support disabled state", () => {
    render(<SubmitButton disabled>Đăng nhập</SubmitButton>);

    expect(screen.getByRole("button")).toBeDisabled();
  });

  it("should prevent click while loading", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(
      <SubmitButton loading onClick={onClick}>
        Đăng nhập
      </SubmitButton>,
    );

    await user.click(screen.getByRole("button"));

    expect(onClick).not.toHaveBeenCalled();
  });
});

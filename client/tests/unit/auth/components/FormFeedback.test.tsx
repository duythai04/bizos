// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";

import { afterEach, describe, expect, it } from "vitest";

import { cleanup, render, screen } from "@testing-library/react";

import { FormError } from "../../../../src/features/core/auth/components/FormError";

import { FormSuccess } from "../../../../src/features/core/auth/components/FormSuccess";

afterEach(cleanup);

describe("FormError", () => {
  it("should render error message", () => {
    render(<FormError message="Đăng nhập thất bại" />);

    expect(screen.getByRole("alert")).toHaveTextContent("Đăng nhập thất bại");
  });

  it("should not render empty error", () => {
    render(<FormError />);

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("should not render null error", () => {
    render(<FormError message={null} />);

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});

describe("FormSuccess", () => {
  it("should render success message", () => {
    render(<FormSuccess message="Đăng ký thành công" />);

    expect(screen.getByRole("status")).toHaveTextContent("Đăng ký thành công");
  });

  it("should not render empty success", () => {
    render(<FormSuccess />);

    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("should not render null success", () => {
    render(<FormSuccess message={null} />);

    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});

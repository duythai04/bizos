// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";

import { afterEach, describe, expect, it } from "vitest";

import { cleanup, render, screen } from "@testing-library/react";

import { FormField } from "../../../../src/features/core/auth/components/FormField";

afterEach(cleanup);

describe("FormField", () => {
  it("should associate label with input", () => {
    render(
      <FormField label="Email">{(props) => <input {...props} />}</FormField>,
    );

    expect(screen.getByLabelText("Email")).toBeInTheDocument();
  });

  it("should render field description", () => {
    render(
      <FormField label="Email" description="Nhập email của bạn">
        {(props) => <input {...props} />}
      </FormField>,
    );

    expect(screen.getByRole("textbox")).toHaveAccessibleDescription(
      "Nhập email của bạn",
    );
  });

  it("should render validation error", () => {
    render(
      <FormField label="Email" error="Email không hợp lệ">
        {(props) => <input {...props} />}
      </FormField>,
    );

    expect(screen.getByRole("alert")).toHaveTextContent("Email không hợp lệ");
  });

  it("should mark invalid input", () => {
    render(
      <FormField label="Email" error="Email không hợp lệ">
        {(props) => <input {...props} />}
      </FormField>,
    );

    expect(screen.getByRole("textbox")).toHaveAttribute("aria-invalid", "true");
  });

  it("should mark required input", () => {
    render(
      <FormField label="Email" required>
        {(props) => <input {...props} />}
      </FormField>,
    );

    expect(screen.getByRole("textbox")).toHaveAttribute(
      "aria-required",
      "true",
    );
  });

  it("should associate error with input", () => {
    render(
      <FormField label="Email" error="Email không hợp lệ">
        {(props) => <input {...props} />}
      </FormField>,
    );

    expect(screen.getByRole("textbox")).toHaveAccessibleDescription(
      "Email không hợp lệ",
    );
  });

  it("should support custom id", () => {
    render(
      <FormField id="login-email" label="Email">
        {(props) => <input {...props} />}
      </FormField>,
    );

    expect(screen.getByRole("textbox")).toHaveAttribute("id", "login-email");
  });
});

// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";

import { cleanup, render, screen } from "@testing-library/react";

import { AccountAvatar } from "../../../../src/features/core/account/components/AccountAvatar";

import { AccountIdentity } from "../../../../src/features/core/account/components/AccountIdentity";

describe("account identity", () => {
  afterEach(() => {
    cleanup();
  });

  it("should display full name and email", () => {
    render(
      <AccountIdentity fullName="Lường Duy Thái" email="test@bizos.local" />,
    );

    expect(screen.getByText("Lường Duy Thái")).toBeTruthy();

    expect(screen.getByText("test@bizos.local")).toBeTruthy();
  });

  it("should display user initials", () => {
    render(
      <AccountIdentity
        fullName="BizOS Test Owner"
        email="login.test@bizos.local"
      />,
    );

    expect(screen.getByText("BO")).toBeTruthy();
  });

  it("should update initials when full name changes", () => {
    const { rerender } = render(
      <AccountIdentity fullName="Lường Duy Thái" email="test@bizos.local" />,
    );

    expect(screen.getByText("LT")).toBeTruthy();

    rerender(
      <AccountIdentity fullName="Nguyễn Văn An" email="test@bizos.local" />,
    );

    expect(screen.getByText("NA")).toBeTruthy();

    expect(screen.queryByText("LT")).toBeNull();
  });

  it("should render fallback icon for an empty name", () => {
    const { container } = render(<AccountAvatar fullName="   " />);

    expect(container.querySelector("svg")).toBeTruthy();
  });

  it("should hide decorative avatar from assistive technology", () => {
    const { container } = render(<AccountAvatar fullName="Lường Duy Thái" />);

    const avatar = container.querySelector('[data-slot="avatar"]');

    expect(avatar?.getAttribute("aria-hidden")).toBe("true");
  });
});

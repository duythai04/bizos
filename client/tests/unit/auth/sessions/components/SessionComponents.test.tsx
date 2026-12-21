// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest";

import { cleanup, fireEvent, render, screen } from "@testing-library/react";

import { SessionCard } from "../../../../../src/features/core/auth/sessions/components/SessionCard";

import { SessionList } from "../../../../../src/features/core/auth/sessions/components/SessionList";

import { SessionStatusBadge } from "../../../../../src/features/core/auth/sessions/components/SessionStatusBadge";

import { SessionListLoading } from "../../../../../src/features/core/auth/sessions/components/SessionListLoading";

import { SessionListError } from "../../../../../src/features/core/auth/sessions/components/SessionListError";

import { SessionListEmpty } from "../../../../../src/features/core/auth/sessions/components/SessionListEmpty";

import type { ManagedSession } from "../../../../../src/features/core/auth/sessions/types/session-management.types";

import type { SessionStatus } from "../../../../../src/features/core/auth/types";

const currentSession: ManagedSession = {
  publicId: "11111111-1111-4111-8111-111111111111",

  ipAddress: "127.0.0.1",

  userAgent: "Firefox Linux",

  status: "ACTIVE",

  current: true,

  createdAt: "2026-12-21T06:00:00Z",

  lastActivityAt: "2026-12-21T06:10:00Z",

  expiresAt: "2030-01-01T00:00:00Z",
};

const otherSession: ManagedSession = {
  ...currentSession,

  publicId: "22222222-2222-4222-8222-222222222222",

  userAgent: "Chrome Windows",

  current: false,
};

afterEach(() => {
  cleanup();
});

describe("SessionStatusBadge", () => {
  const cases: [SessionStatus, string][] = [
    ["ACTIVE", "Đang hoạt động"],

    ["REVOKED", "Đã thu hồi"],

    ["EXPIRED", "Đã hết hạn"],
  ];

  it.each(cases)("should render %s status", (status, label) => {
    render(<SessionStatusBadge status={status} />);

    expect(screen.getByText(label)).toBeTruthy();
  });
});

describe("SessionCard", () => {
  it("should render session device information", () => {
    render(<SessionCard session={currentSession} onRevoke={vi.fn()} />);

    expect(
      screen.getByRole("heading", {
        name: "Firefox trên Linux",
      }),
    ).toBeTruthy();

    expect(screen.getByText("127.0.0.1")).toBeTruthy();

    expect(screen.getByText("Hoạt động gần nhất")).toBeTruthy();
  });

  it("should identify current session", () => {
    render(<SessionCard session={currentSession} onRevoke={vi.fn()} />);

    expect(screen.getByText("Phiên hiện tại")).toBeTruthy();
  });

  it("should hide revoke action for current session", () => {
    render(<SessionCard session={currentSession} onRevoke={vi.fn()} />);

    expect(
      screen.queryByRole("button", {
        name: "Đăng xuất thiết bị",
      }),
    ).toBeNull();
  });

  it("should request revocation of another session", () => {
    const onRevoke = vi.fn();

    render(<SessionCard session={otherSession} onRevoke={onRevoke} />);

    fireEvent.click(
      screen.getByRole("button", {
        name: "Đăng xuất thiết bị",
      }),
    );

    expect(onRevoke).toHaveBeenCalledWith(otherSession.publicId);
  });

  it("should show loading during revocation", () => {
    render(
      <SessionCard session={otherSession} onRevoke={vi.fn()} isRevoking />,
    );

    const button = screen.getByRole("button", {
      name: "Đang đăng xuất...",
    });

    expect(button.hasAttribute("disabled")).toBe(true);
  });

  it("should disable revocation actions when busy", () => {
    const onRevoke = vi.fn();

    render(
      <SessionCard
        session={otherSession}
        onRevoke={onRevoke}
        actionsDisabled
      />,
    );

    const button = screen.getByRole("button", {
      name: "Đăng xuất thiết bị",
    });

    expect(button.hasAttribute("disabled")).toBe(true);

    fireEvent.click(button);

    expect(onRevoke).not.toHaveBeenCalled();
  });

  it("should hide revocation for expired session", () => {
    render(
      <SessionCard
        session={{
          ...otherSession,

          status: "EXPIRED",
        }}
        onRevoke={vi.fn()}
      />,
    );

    expect(screen.queryByRole("button")).toBeNull();
  });

  it("should handle missing session metadata", () => {
    render(
      <SessionCard
        session={{
          ...otherSession,

          ipAddress: null,

          userAgent: null,
        }}
        onRevoke={vi.fn()}
      />,
    );

    expect(screen.getByText("Trình duyệt không xác định")).toBeTruthy();

    expect(screen.getByText("Không xác định")).toBeTruthy();
  });
});

describe("SessionList", () => {
  it("should render all sessions", () => {
    render(
      <SessionList
        sessions={[currentSession, otherSession]}
        onRevoke={vi.fn()}
      />,
    );

    expect(screen.getAllByRole("article")).toHaveLength(2);
  });

  it("should render current session first", () => {
    render(
      <SessionList
        sessions={[otherSession, currentSession]}
        onRevoke={vi.fn()}
      />,
    );

    const cards = screen.getAllByRole("article");

    expect(cards[0]?.textContent).toContain("Phiên hiện tại");
  });

  it("should display empty state", () => {
    render(<SessionList sessions={[]} onRevoke={vi.fn()} />);

    expect(screen.getByText("Không có phiên đăng nhập")).toBeTruthy();
  });
});

describe("session list feedback", () => {
  it("should render loading state", () => {
    render(<SessionListLoading />);

    expect(screen.getByRole("status").textContent).toContain(
      "Đang tải danh sách phiên đăng nhập",
    );
  });

  it("should render empty state", () => {
    render(<SessionListEmpty />);

    expect(screen.getByText("Không có phiên đăng nhập")).toBeTruthy();
  });

  it("should display error and handle retry", () => {
    const onRetry = vi.fn();

    render(
      <SessionListError
        error={{
          reason: "network",

          message: "Không thể kết nối đến BizOS.",

          retryAfterSeconds: null,
        }}
        onRetry={onRetry}
      />,
    );

    expect(screen.getByRole("alert").textContent).toBe(
      "Không thể kết nối đến BizOS.",
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: "Thử lại",
      }),
    );

    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("should disable retry when unavailable", () => {
    render(
      <SessionListError
        error={{
          reason: "rate-limited",

          message: "Bạn đã gửi quá nhiều yêu cầu.",

          retryAfterSeconds: 30,
        }}
        onRetry={vi.fn()}
        retryDisabled
      />,
    );

    expect(
      screen
        .getByRole("button", {
          name: "Thử lại",
        })
        .hasAttribute("disabled"),
    ).toBe(true);
  });
});

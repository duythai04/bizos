// @vitest-environment jsdom

import { act, cleanup, renderHook } from "@testing-library/react";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useCountdown } from "../../../../src/features/core/auth/hooks/useCountdown";

beforeEach(() => {
  vi.useFakeTimers();

  vi.setSystemTime(new Date("2026-12-17T12:00:00Z"));
});

afterEach(() => {
  cleanup();

  vi.clearAllTimers();

  vi.useRealTimers();
});

describe("useCountdown", () => {
  it("should start inactive", () => {
    const { result } = renderHook(() => useCountdown());

    expect(result.current.remainingSeconds).toBe(0);
    expect(result.current.isActive).toBe(false);
    expect(result.current.isBlocked()).toBe(false);
  });

  it("should start countdown", () => {
    const { result } = renderHook(() => useCountdown());

    act(() => {
      result.current.start(60);
    });

    expect(result.current.remainingSeconds).toBe(60);
    expect(result.current.isActive).toBe(true);
    expect(result.current.isBlocked()).toBe(true);
  });

  it("should decrease remaining seconds", () => {
    const { result } = renderHook(() => useCountdown());

    act(() => {
      result.current.start(60);
    });

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(result.current.remainingSeconds).toBe(59);
  });

  it("should complete countdown", () => {
    const { result } = renderHook(() => useCountdown());

    act(() => {
      result.current.start(60);
    });

    act(() => {
      vi.advanceTimersByTime(60_000);
    });

    expect(result.current.remainingSeconds).toBe(0);
    expect(result.current.isActive).toBe(false);
    expect(result.current.isBlocked()).toBe(false);
  });

  it("should not produce negative values", () => {
    const { result } = renderHook(() => useCountdown());

    act(() => {
      result.current.start(5);
    });

    act(() => {
      vi.advanceTimersByTime(10_000);
    });

    expect(result.current.remainingSeconds).toBe(0);
  });

  it("should reset countdown", () => {
    const { result } = renderHook(() => useCountdown());

    act(() => {
      result.current.start(60);
    });

    act(() => {
      result.current.reset();
    });

    expect(result.current.remainingSeconds).toBe(0);
    expect(result.current.isActive).toBe(false);
  });

  it("should replace existing countdown", () => {
    const { result } = renderHook(() => useCountdown());

    act(() => {
      result.current.start(60);
    });

    act(() => {
      result.current.start(120);
    });

    expect(result.current.remainingSeconds).toBe(120);
  });

  it("should handle zero seconds", () => {
    const { result } = renderHook(() => useCountdown());

    act(() => {
      result.current.start(0);
    });

    expect(result.current.isActive).toBe(false);
    expect(result.current.isBlocked()).toBe(false);
  });

  it.each([-1, NaN, Infinity, 1.5])(
    "should reject invalid duration %#",
    (value) => {
      const { result } = renderHook(() => useCountdown());

      act(() => {
        result.current.start(value);
      });

      expect(result.current.remainingSeconds).toBe(0);
      expect(result.current.isActive).toBe(false);
    },
  );

  it("should calculate remaining time from deadline", () => {
    const { result } = renderHook(() => useCountdown());

    act(() => {
      result.current.start(60);
    });

    act(() => {
      vi.setSystemTime(new Date("2026-12-17T12:00:30Z"));

      document.dispatchEvent(new Event("visibilitychange"));
    });

    expect(result.current.remainingSeconds).toBe(30);
  });

  it("should clean up timers on unmount", () => {
    const { result, unmount } = renderHook(() => useCountdown());

    act(() => {
      result.current.start(60);
    });

    expect(vi.getTimerCount()).toBeGreaterThan(0);

    unmount();

    expect(vi.getTimerCount()).toBe(0);
  });
});

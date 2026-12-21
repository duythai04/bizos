import type { ManagedSession } from "../types/session-management.types";

export type SessionDeviceKind = "desktop" | "mobile" | "unknown";

export interface SessionDevice {
  browser: string;

  operatingSystem: string;

  kind: SessionDeviceKind;

  label: string;
}

export function getSessionDevice(userAgent: string | null): SessionDevice {
  const agent = userAgent?.trim() ?? "";

  let browser = "Trình duyệt không xác định";

  let operatingSystem = "Hệ điều hành không xác định";

  let kind: SessionDeviceKind = "unknown";

  if (/Edg(?:e|A|iOS)?\//i.test(agent)) {
    browser = "Microsoft Edge";
  } else if (/OPR\/|Opera/i.test(agent)) {
    browser = "Opera";
  } else if (/Firefox|FxiOS/i.test(agent)) {
    browser = "Firefox";
  } else if (/Chrome|CriOS/i.test(agent)) {
    browser = "Google Chrome";
  } else if (/Safari/i.test(agent)) {
    browser = "Safari";
  }

  if (/Android/i.test(agent)) {
    operatingSystem = "Android";

    kind = "mobile";
  } else if (/iPhone|iPad|iPod/i.test(agent)) {
    operatingSystem = "iOS";

    kind = "mobile";
  } else if (/Windows/i.test(agent)) {
    operatingSystem = "Windows";

    kind = "desktop";
  } else if (/CrOS/i.test(agent)) {
    operatingSystem = "ChromeOS";

    kind = "desktop";
  } else if (/Macintosh|Mac OS X/i.test(agent)) {
    operatingSystem = "macOS";

    kind = "desktop";
  } else if (/Linux/i.test(agent)) {
    operatingSystem = "Linux";

    kind = "desktop";
  }

  return {
    browser,

    operatingSystem,

    kind,

    label:
      operatingSystem === "Hệ điều hành không xác định"
        ? browser
        : `${browser} trên ${operatingSystem}`,
  };
}

const dateFormatter = new Intl.DateTimeFormat(
  "vi-VN",

  {
    dateStyle: "medium",

    timeStyle: "short",
  },
);

export function formatSessionDate(value: string | null): string {
  if (!value) {
    return "Không xác định";
  }

  const date = new Date(value);

  if (!Number.isFinite(date.getTime())) {
    return "Không xác định";
  }

  return dateFormatter.format(date);
}

export function sortSessions(
  sessions: readonly ManagedSession[],
): ManagedSession[] {
  return [...sessions].sort((first, second) => {
    if (first.current !== second.current) {
      return first.current ? -1 : 1;
    }

    const firstActivity = Date.parse(first.lastActivityAt);

    const secondActivity = Date.parse(second.lastActivityAt);

    return (
      (Number.isFinite(secondActivity) ? secondActivity : 0) -
      (Number.isFinite(firstActivity) ? firstActivity : 0)
    );
  });
}

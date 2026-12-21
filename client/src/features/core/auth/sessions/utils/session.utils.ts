import type { AuthState } from "../../types/auth-state.types";

import type {
  ManagedSession,
  SessionIdentity,
  CurrentSessionIdentification,
} from "../types/session-management.types";

export function getSessionIdentity(state: AuthState): SessionIdentity | null {
  if (state.status !== "authenticated" && state.status !== "refreshing") {
    return null;
  }

  return {
    userPublicId: state.session.response.user.publicId,

    sessionPublicId: state.session.response.session.publicId,
  };
}

export function isSameSessionIdentity(
  first: SessionIdentity | null,

  second: SessionIdentity | null,
): boolean {
  if (!first || !second) {
    return false;
  }

  return (
    first.userPublicId === second.userPublicId &&
    first.sessionPublicId === second.sessionPublicId
  );
}

export function identifyCurrentSession(
  sessions: readonly ManagedSession[],

  identity: SessionIdentity,
): CurrentSessionIdentification {
  const publicIds = new Set(sessions.map((session) => session.publicId));

  if (publicIds.size !== sessions.length) {
    return {
      status: "invalid",

      reason: "duplicate-session-id",
    };
  }

  const currentSessions = sessions.filter((session) => session.current);

  if (currentSessions.length === 0) {
    return {
      status: "invalid",

      reason: "missing-current-session",
    };
  }

  if (currentSessions.length > 1) {
    return {
      status: "invalid",

      reason: "multiple-current-sessions",
    };
  }

  const [currentSession] = currentSessions;

  if (!currentSession) {
    return {
      status: "invalid",

      reason: "missing-current-session",
    };
  }

  if (currentSession.publicId !== identity.sessionPublicId) {
    return {
      status: "invalid",

      reason: "current-session-mismatch",
    };
  }

  if (currentSession.status !== "ACTIVE") {
    return {
      status: "invalid",

      reason: "inactive-current-session",
    };
  }

  return {
    status: "identified",

    session: currentSession,
  };
}

export function hasValidCurrentSession(
  sessions: readonly ManagedSession[],

  identity: SessionIdentity,
): boolean {
  return (
    identifyCurrentSession(
      sessions,

      identity,
    ).status === "identified"
  );
}

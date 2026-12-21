import { authStore } from "../../stores/auth.store";

import { useAuthState } from "../../hooks/useAuthState";

import {
  getSessionIdentity,
  identifyCurrentSession,
  isSameSessionIdentity,
} from "../utils/session.utils";

import { createSessionError } from "../utils/session-error.utils";

import type { SessionListSnapshot } from "../types/session-management.types";

import { SessionList } from "./SessionList";

import { SessionListError } from "./SessionListError";

interface VerifiedSessionListProps {
  snapshot: SessionListSnapshot;

  onRevoke: (publicId: string) => void;

  onRetry: () => void;

  revokingPublicId?: string | null;

  actionsDisabled?: boolean;
}

export function VerifiedSessionList({
  snapshot,

  onRevoke,

  onRetry,

  revokingPublicId = null,

  actionsDisabled = false,
}: VerifiedSessionListProps) {
  const authState = useAuthState();

  const identity = getSessionIdentity(authState);

  if (!identity) {
    return null;
  }

  const disabled =
    actionsDisabled ||
    authState.status !== "authenticated" ||
    revokingPublicId !== null;

  if (
    !isSameSessionIdentity(
      snapshot.identity,

      identity,
    )
  ) {
    return (
      <SessionListError
        error={createSessionError(
          "invalid-session",

          "Phiên đăng nhập đã thay đổi. Vui lòng tải lại danh sách.",
        )}
        onRetry={onRetry}
        retryDisabled={disabled}
      />
    );
  }

  const identification = identifyCurrentSession(
    snapshot.sessions,

    identity,
  );

  if (identification.status === "invalid") {
    return (
      <SessionListError
        error={createSessionError(
          "invalid-response",

          "Không thể xác minh phiên hiện tại. Vui lòng tải lại danh sách.",
        )}
        onRetry={onRetry}
        retryDisabled={disabled}
      />
    );
  }

  function handleRevoke(publicId: string): void {
    if (disabled) {
      return;
    }

    const latestState = authStore.getState();

    if (latestState.status !== "authenticated") {
      return;
    }

    const latestIdentity = getSessionIdentity(latestState);

    if (
      !isSameSessionIdentity(
        snapshot.identity,

        latestIdentity,
      )
    ) {
      return;
    }

    if (publicId === snapshot.identity.sessionPublicId) {
      return;
    }

    const target = snapshot.sessions.find(
      (session) => session.publicId === publicId,
    );

    if (!target || target.current || target.status !== "ACTIVE") {
      return;
    }

    onRevoke(publicId);
  }

  return (
    <SessionList
      sessions={snapshot.sessions}
      onRevoke={handleRevoke}
      revokingPublicId={revokingPublicId}
      actionsDisabled={disabled}
    />
  );
}

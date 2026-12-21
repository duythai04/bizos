import { useEffect, useRef, useState } from "react";

import { RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";

import { authStore } from "../../stores/auth.store";

import { useAuthState } from "../../hooks/useAuthState";

import { useSessions } from "../hooks/useSessions";

import { useRevokeSession } from "../hooks/useRevokeSession";

import { sessionManagementService } from "../services/session-management.service";

import {
  getSessionIdentity,
  isSameSessionIdentity,
} from "../utils/session.utils";

import type { SessionIdentity } from "../types/session-management.types";

import { VerifiedSessionList } from "./VerifiedSessionList";

import { SessionListLoading } from "./SessionListLoading";

import { SessionListError } from "./SessionListError";

import { RevokeSessionDialog } from "./RevokeSessionDialog";

interface SessionRevocationPanelProps {
  actionsDisabled?: boolean;

  service?: typeof sessionManagementService;
}

interface SessionSelection {
  identity: SessionIdentity;

  publicId: string;
}

interface SessionNotice {
  identity: SessionIdentity;

  kind: "success" | "warning";

  message: string;
}

export function SessionRevocationPanel({
  actionsDisabled = false,

  service = sessionManagementService,
}: SessionRevocationPanelProps) {
  const authState = useAuthState();

  const identity = getSessionIdentity(authState);

  const userPublicId = identity?.userPublicId ?? null;

  const sessionPublicId = identity?.sessionPublicId ?? null;

  const sessionList = useSessions(service);

  const revocation = useRevokeSession(service);

  const headingRef = useRef<HTMLHeadingElement>(null);

  const triggerRef = useRef<HTMLElement | null>(null);

  const operationRef = useRef<SessionSelection | null>(null);

  const [selection, setSelection] = useState<SessionSelection | null>(null);

  const [notice, setNotice] = useState<SessionNotice | null>(null);

  const [reloadRequired, setReloadRequired] = useState<SessionIdentity | null>(
    null,
  );

  const [dialogError, setDialogError] = useState<string | null>(null);

  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    setSelection(null);

    setNotice(null);

    setReloadRequired(null);

    setDialogError(null);

    setConfirming(false);

    return () => {
      operationRef.current = null;
    };
  }, [userPublicId, sessionPublicId]);

  const mustReload = isSameSessionIdentity(
    identity,

    reloadRequired,
  );

  const busy = confirming || revocation.isRevoking;

  const blocked =
    actionsDisabled ||
    authState.status !== "authenticated" ||
    busy ||
    mustReload;

  const currentNotice =
    notice &&
    isSameSessionIdentity(
      notice.identity,

      identity,
    )
      ? notice
      : null;

  const snapshot = sessionList.snapshot;

  const selectedSession =
    selection &&
    snapshot &&
    isSameSessionIdentity(
      selection.identity,

      identity,
    ) &&
    isSameSessionIdentity(
      snapshot.identity,

      identity,
    )
      ? (snapshot.sessions.find(
          (session) =>
            session.publicId === selection.publicId &&
            !session.current &&
            session.status === "ACTIVE",
        ) ?? null)
      : null;

  async function reloadList(): Promise<void> {
    const result = await sessionList.reload();

    if (
      result.status === "success" &&
      isSameSessionIdentity(
        result.data.identity,

        getSessionIdentity(authStore.getState()),
      )
    ) {
      setReloadRequired(null);
    }
  }

  function selectSession(publicId: string): void {
    if (blocked || !snapshot || !identity) {
      return;
    }

    if (
      !isSameSessionIdentity(
        snapshot.identity,

        identity,
      )
    ) {
      return;
    }

    const target = snapshot.sessions.find(
      (session) => session.publicId === publicId,
    );

    if (
      !target ||
      target.current ||
      target.status !== "ACTIVE" ||
      target.publicId === identity.sessionPublicId
    ) {
      return;
    }

    triggerRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    setNotice(null);

    setDialogError(null);

    revocation.clearError();

    setSelection({
      identity,

      publicId,
    });
  }

  function closeDialog(): void {
    if (busy || operationRef.current) {
      return;
    }

    setSelection(null);

    setDialogError(null);

    revocation.clearError();
  }

  function restoreFocus(): void {
    const trigger = triggerRef.current;

    triggerRef.current = null;

    if (trigger?.isConnected && !trigger.hasAttribute("disabled")) {
      trigger.focus();

      return;
    }

    headingRef.current?.focus();
  }

  async function confirmRevoke(): Promise<void> {
    if (
      !selectedSession ||
      !snapshot ||
      !identity ||
      blocked ||
      operationRef.current
    ) {
      return;
    }

    const latestIdentity = getSessionIdentity(authStore.getState());

    if (
      !isSameSessionIdentity(
        snapshot.identity,

        latestIdentity,
      )
    ) {
      setSelection(null);

      return;
    }

    const operation: SessionSelection = {
      identity,

      publicId: selectedSession.publicId,
    };

    operationRef.current = operation;

    setConfirming(true);

    setDialogError(null);

    try {
      const result = await revocation.revoke(
        snapshot,

        operation.publicId,
      );

      if (
        operationRef.current !== operation ||
        !isSameSessionIdentity(
          operation.identity,

          getSessionIdentity(authStore.getState()),
        )
      ) {
        return;
      }

      if (result.status === "success") {
        triggerRef.current = null;

        setSelection(null);

        setReloadRequired(operation.identity);

        setNotice({
          identity: operation.identity,

          kind: "success",

          message: "Đã đăng xuất thiết bị thành công.",
        });

        await reloadList();

        return;
      }

      if (result.status === "failed") {
        const requiresRevalidation = [
          "uncertain",

          "not-found",

          "invalid-session",

          "invalid-response",

          "unauthorized",
        ].includes(result.error.reason);

        if (requiresRevalidation) {
          triggerRef.current = null;

          setSelection(null);

          setReloadRequired(operation.identity);

          setNotice({
            identity: operation.identity,

            kind: "warning",

            message:
              "Chưa thể xác nhận trạng thái phiên. Danh sách cần được tải lại.",
          });

          await reloadList();

          return;
        }

        setDialogError(result.error.message);

        return;
      }

      if (result.status === "busy") {
        setDialogError("Đang xử lý phiên đăng nhập. Vui lòng thử lại sau.");

        return;
      }

      if (result.status === "cancelled") {
        setSelection(null);

        setReloadRequired(operation.identity);

        setNotice({
          identity: operation.identity,

          kind: "warning",

          message: "Thao tác đã bị gián đoạn. Vui lòng tải lại danh sách.",
        });

        await reloadList();

        return;
      }

      setSelection(null);
    } finally {
      if (operationRef.current === operation) {
        operationRef.current = null;

        setConfirming(false);
      }
    }
  }

  if (!identity) {
    return null;
  }

  return (
    <section className="space-y-5" aria-labelledby="session-list-heading">
      <div
        className="flex flex-wrap items-center
          justify-between gap-3"
      >
        <h2
          id="session-list-heading"
          ref={headingRef}
          tabIndex={-1}
          className="text-xl font-semibold outline-none"
        >
          Thiết bị đăng nhập
        </h2>

        <Button
          type="button"
          variant="outline"
          className="gap-2"
          disabled={
            sessionList.isLoading ||
            busy ||
            actionsDisabled ||
            authState.status !== "authenticated"
          }
          onClick={() => void reloadList()}
        >
          <RefreshCw
            className={[
              "size-4",

              sessionList.isLoading ? "animate-spin" : "",
            ].join(" ")}
            aria-hidden="true"
          />
          Tải lại
        </Button>
      </div>

      {currentNotice && (
        <div
          role="status"
          className={[
            "rounded-xl border p-4 text-sm",

            currentNotice.kind === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-amber-200 bg-amber-50 text-amber-900",
          ].join(" ")}
        >
          {currentNotice.message}
        </div>
      )}

      {mustReload && !sessionList.isLoading && (
        <p role="status" className="text-sm text-muted-foreground">
          Vui lòng tải lại danh sách trước khi thực hiện thao tác tiếp theo.
        </p>
      )}

      {sessionList.isLoading && <SessionListLoading />}

      {sessionList.error && (
        <SessionListError
          error={sessionList.error}
          onRetry={() => void reloadList()}
          retryDisabled={
            busy || actionsDisabled || authState.status !== "authenticated"
          }
        />
      )}

      {snapshot && (
        <VerifiedSessionList
          snapshot={snapshot}
          onRevoke={selectSession}
          onRetry={() => void reloadList()}
          revokingPublicId={revocation.revokingPublicId}
          actionsDisabled={blocked}
        />
      )}

      {sessionList.state.status === "idle" && (
        <p role="status" className="text-sm text-muted-foreground">
          Chưa có dữ liệu phiên đăng nhập.
        </p>
      )}

      <RevokeSessionDialog
        session={selectedSession}
        busy={busy}
        confirmDisabled={
          actionsDisabled || mustReload || authState.status !== "authenticated"
        }
        errorMessage={dialogError}
        onConfirm={() => void confirmRevoke()}
        onCancel={closeDialog}
        onRestoreFocus={restoreFocus}
      />
    </section>
  );
}

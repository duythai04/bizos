import type { ManagedSession } from "../types/session-management.types";

import { sortSessions } from "../utils/session-display.utils";

import { SessionCard } from "./SessionCard";

import { SessionListEmpty } from "./SessionListEmpty";

interface SessionListProps {
  sessions: readonly ManagedSession[];

  onRevoke: (publicId: string) => void;

  revokingPublicId?: string | null;

  actionsDisabled?: boolean;
}

export function SessionList({
  sessions,

  onRevoke,

  revokingPublicId = null,

  actionsDisabled = false,
}: SessionListProps) {
  if (sessions.length === 0) {
    return <SessionListEmpty />;
  }

  const sortedSessions = sortSessions(sessions);

  return (
    <ul
      role="list"
      aria-label="Danh sách phiên đăng nhập"
      className="space-y-4"
    >
      {sortedSessions.map((session) => (
        <li key={session.publicId}>
          <SessionCard
            session={session}
            onRevoke={onRevoke}
            isRevoking={revokingPublicId === session.publicId}
            actionsDisabled={actionsDisabled || revokingPublicId !== null}
          />
        </li>
      ))}
    </ul>
  );
}

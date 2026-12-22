import type {
  AuthSyncEvent,
  AuthSyncListener,
  AuthSyncMessage,
} from "../types/auth-sync.types";

const AUTH_SYNC_CHANNEL_NAME = "bizos:auth:sync:v1";

const SESSION_ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type MessageListener = (message: unknown) => void;

export interface AuthSyncTransport {
  send(message: AuthSyncMessage): void;

  subscribe(listener: MessageListener): () => void;

  close(): void;
}

type OpenTransport = () => AuthSyncTransport | null;

export function parseAuthSyncMessage(value: unknown): AuthSyncEvent | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return null;
  }

  const message = value as Record<string, unknown>;

  if (message.version !== 1) {
    return null;
  }

  if (message.type === "password-reset") {
    if (Object.keys(message).length !== 2) {
      return null;
    }

    return {
      type: "password-reset",
    };
  }

  if (message.type === "logout-all") {
    if (Object.keys(message).length !== 3) {
      return null;
    }

    if (
      typeof message.userId !== "string" ||
      !SESSION_ID_PATTERN.test(message.userId)
    ) {
      return null;
    }

    return {
      type: "logout-all",

      userId: message.userId,
    };
  }

  if (
    message.type !== "login" &&
    message.type !== "logout" &&
    message.type !== "password-changed"
  ) {
    return null;
  }

  if (Object.keys(message).length !== 3) {
    return null;
  }

  if (
    typeof message.sessionId !== "string" ||
    !SESSION_ID_PATTERN.test(message.sessionId)
  ) {
    return null;
  }

  return {
    type: message.type,

    sessionId: message.sessionId,
  };
}

function encodeAuthSyncEvent(event: AuthSyncEvent): AuthSyncMessage {
  if (event.type === "password-reset") {
    return {
      version: 1,

      type: "password-reset",
    };
  }

  if (event.type === "logout-all") {
    return {
      version: 1,

      type: "logout-all",

      userId: event.userId,
    };
  }

  return {
    version: 1,

    type: event.type,

    sessionId: event.sessionId,
  };
}

function openBrowserTransport(): AuthSyncTransport | null {
  if (
    typeof window === "undefined" ||
    typeof window.BroadcastChannel !== "function"
  ) {
    return null;
  }

  const channel = new window.BroadcastChannel(AUTH_SYNC_CHANNEL_NAME);

  return {
    send(message) {
      channel.postMessage(message);
    },

    subscribe(listener) {
      const handleMessage = (event: MessageEvent<unknown>) => {
        listener(event.data);
      };

      channel.addEventListener("message", handleMessage);

      return () => {
        channel.removeEventListener("message", handleMessage);
      };
    },

    close() {
      channel.close();
    },
  };
}

export function createAuthSyncChannel(
  openTransport: OpenTransport = openBrowserTransport,
) {
  let transport: AuthSyncTransport | null = null;

  let unsubscribe: (() => void) | undefined;

  function stop(): void {
    const currentTransport = transport;

    const currentUnsubscribe = unsubscribe;

    transport = null;

    unsubscribe = undefined;

    try {
      currentUnsubscribe?.();
    } finally {
      currentTransport?.close();
    }
  }

  function start(listener: AuthSyncListener): () => void {
    if (transport) {
      return () => {};
    }

    try {
      const currentTransport = openTransport();

      if (!currentTransport) {
        return () => {};
      }

      transport = currentTransport;

      unsubscribe = currentTransport.subscribe((message) => {
        if (transport !== currentTransport) {
          return;
        }

        const event = parseAuthSyncMessage(message);

        if (event) {
          listener(event);
        }
      });

      return () => {
        if (transport === currentTransport) {
          stop();
        }
      };
    } catch {
      stop();

      return () => {};
    }
  }

  function publish(event: AuthSyncEvent): boolean {
    if (!transport) {
      return false;
    }

    const message = encodeAuthSyncEvent(event);

    if (!parseAuthSyncMessage(message)) {
      return false;
    }

    try {
      transport.send(message);

      return true;
    } catch {
      return false;
    }
  }

  function isRunning(): boolean {
    return transport !== null;
  }

  return Object.freeze({
    start,
    stop,
    publish,
    isRunning,
  });
}

export const authSyncChannel = createAuthSyncChannel();

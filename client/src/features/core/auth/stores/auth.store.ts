import type {
  AuthAnonymousReason,
  AuthBootstrapFailure,
  AuthBootstrapState,
  AuthLoginResponse,
  AuthRefreshedTokens,
  AuthRefreshFailure,
  AuthRefreshingState,
  AuthSession,
  AuthState,
  AuthLoggingOutState,
  AuthIdleState,
  AuthUserProfileUpdate,
} from "../types/auth-state.types";

const MAX_TIMER_DELAY = 2_147_483_647;

type Listener = () => void;

export function createAuthStore() {
  const initialState: AuthState = {
    status: "idle",
    session: null,
  };

  let currentState: AuthState = initialState;

  let pendingProfileUpdate: {
    readonly attempt: AuthRefreshingState;
    readonly fullName: string;
  } | null = null;

  let expirationTimer: ReturnType<typeof setTimeout> | undefined;

  const listeners = new Set<Listener>();

  function getState(): AuthState {
    return currentState;
  }

  function getInitialState(): AuthState {
    return initialState;
  }

  function subscribe(listener: Listener) {
    listeners.add(listener);

    return () => {
      listeners.delete(listener);
    };
  }

  function publish(nextState: AuthState): void {
    currentState = nextState;

    listeners.forEach((listener) => {
      listener();
    });
  }

  function prepareSyncBootstrap(): AuthIdleState | null {
    if (currentState.session) {
      return null;
    }

    stopExpirationTimer();

    const nextState: AuthIdleState = {
      status: "idle",
      session: null,
    };

    publish(nextState);

    return nextState;
  }

  function stopExpirationTimer(): void {
    if (expirationTimer !== undefined) {
      clearTimeout(expirationTimer);

      expirationTimer = undefined;
    }
  }

  function getSession(): AuthSession | null {
    return currentState.session;
  }

  function getAccessToken(): string | null {
    const session = getSession();

    if (!session || Date.now() >= session.accessTokenExpiresAt) {
      return null;
    }

    return session.response.accessToken;
  }

  function clearSession(reason: AuthAnonymousReason = "manual"): void {
    pendingProfileUpdate = null;

    stopExpirationTimer();

    publish({
      status: "anonymous",

      session: null,

      reason,
    });
  }

  function scheduleExpiration(session: AuthSession): void {
    const remainingMs = Math.max(0, session.accessTokenExpiresAt - Date.now());

    const timer = setTimeout(
      () => {
        if (expirationTimer !== timer) {
          return;
        }

        expirationTimer = undefined;

        if (
          currentState.status !== "authenticated" ||
          currentState.session !== session
        ) {
          return;
        }

        if (Date.now() < session.accessTokenExpiresAt) {
          scheduleExpiration(session);

          return;
        }

        clearSession("expired");
      },
      Math.min(remainingMs, MAX_TIMER_DELAY),
    );

    expirationTimer = timer;
  }

  function setAuthenticated(response: AuthLoginResponse): void {
    const lifetimeMs = response.expiresIn * 1000;

    if (!Number.isFinite(lifetimeMs) || lifetimeMs <= 0) {
      throw new Error("Invalid access token expiration");
    }

    pendingProfileUpdate = null;

    const session: AuthSession = {
      response,

      accessTokenExpiresAt: Date.now() + lifetimeMs,
    };

    stopExpirationTimer();

    scheduleExpiration(session);

    publish({
      status: "authenticated",

      session,
    });
  }
  function applyProfileUpdate(
    session: AuthSession,
    fullName: string,
  ): AuthSession {
    if (session.response.user.fullName === fullName) {
      return session;
    }

    return {
      ...session,

      response: {
        ...session.response,

        user: {
          ...session.response.user,

          fullName,
        },
      },
    };
  }

  function updateAuthenticatedUser(update: AuthUserProfileUpdate): boolean {
    const state = currentState;

    if (state.status !== "authenticated" && state.status !== "refreshing") {
      return false;
    }

    const session = state.session;

    if (
      session.response.user.publicId !== update.userPublicId ||
      session.response.session.publicId !== update.sessionPublicId
    ) {
      return false;
    }

    const fullName = update.fullName.trim();

    if (!fullName) {
      return false;
    }

    if (state.status === "refreshing") {
      pendingProfileUpdate = {
        attempt: state,
        fullName,
      };

      return true;
    }

    if (!getAccessToken()) {
      return false;
    }

    const updatedSession = applyProfileUpdate(session, fullName);

    if (updatedSession === session) {
      return true;
    }

    stopExpirationTimer();

    scheduleExpiration(updatedSession);

    publish({
      status: "authenticated",

      session: updatedSession,
    });

    return true;
  }

  function consumeRefreshProfileUpdate(
    attempt: AuthRefreshingState,
  ): AuthSession {
    const pending = pendingProfileUpdate;

    if (!pending || pending.attempt !== attempt) {
      return attempt.session;
    }

    pendingProfileUpdate = null;

    return applyProfileUpdate(attempt.session, pending.fullName);
  }

  function beginBootstrap(): AuthBootstrapState | null {
    if (
      currentState.status !== "idle" &&
      currentState.status !== "unavailable"
    ) {
      return null;
    }

    const attempt: AuthBootstrapState = {
      status: "bootstrapping",
      session: null,
    };

    publish(attempt);

    return attempt;
  }

  function completeBootstrap(
    attempt: AuthBootstrapState,
    response: AuthLoginResponse,
  ): boolean {
    if (currentState !== attempt) {
      return false;
    }

    setAuthenticated(response);

    return true;
  }

  function failBootstrap(
    attempt: AuthBootstrapState,
    failure: AuthBootstrapFailure,
  ): boolean {
    if (currentState !== attempt) {
      return false;
    }

    if (failure === "anonymous") {
      clearSession("no-session");

      return true;
    }

    stopExpirationTimer();

    publish({
      status: "unavailable",
      session: null,
    });

    return true;
  }

  function beginRefresh(): AuthRefreshingState | null {
    if (currentState.status !== "authenticated") {
      return null;
    }

    const attempt: AuthRefreshingState = {
      status: "refreshing",
      session: currentState.session,
    };

    stopExpirationTimer();

    publish(attempt);

    return attempt;
  }

  function completeRefresh(
    attempt: AuthRefreshingState,

    tokens: AuthRefreshedTokens,
  ): boolean {
    if (currentState !== attempt) {
      return false;
    }

    const session = consumeRefreshProfileUpdate(attempt);

    setAuthenticated({
      ...session.response,

      accessToken: tokens.accessToken,

      tokenType: tokens.tokenType,

      expiresIn: tokens.expiresIn,
    });

    return true;
  }

  function failRefresh(
    attempt: AuthRefreshingState,

    failure: AuthRefreshFailure,
  ): boolean {
    if (currentState !== attempt) {
      return false;
    }

    if (failure === "invalid-session") {
      clearSession("no-session");

      return true;
    }

    const session = consumeRefreshProfileUpdate(attempt);

    if (Date.now() >= session.accessTokenExpiresAt) {
      clearSession("expired");

      return true;
    }

    scheduleExpiration(session);

    publish({
      status: "authenticated",

      session,
    });

    return true;
  }

  return {
    getState,
    getInitialState,
    subscribe,
    getSession,
    getAccessToken,
    setAuthenticated,
    updateAuthenticatedUser,
    clearSession,
    beginBootstrap,
    completeBootstrap,
    failBootstrap,
    beginRefresh,
    completeRefresh,
    failRefresh,
    beginLogout,
    completeLogout,
    failLogout,
    prepareSyncBootstrap,
  };

  function beginLogout(): AuthLoggingOutState | null {
    if (currentState.status !== "authenticated" || !getAccessToken()) {
      return null;
    }

    const attempt: AuthLoggingOutState = {
      status: "logging-out",
      session: currentState.session,
    };

    stopExpirationTimer();

    publish(attempt);

    return attempt;
  }

  function completeLogout(
    attempt: AuthLoggingOutState,

    reason: "logout" | "logout-all" = "logout",
  ): boolean {
    if (currentState !== attempt) {
      return false;
    }

    clearSession(reason);

    return true;
  }

  function failLogout(attempt: AuthLoggingOutState): boolean {
    if (currentState !== attempt) {
      return false;
    }

    const session = attempt.session;

    if (Date.now() >= session.accessTokenExpiresAt) {
      clearSession("expired");

      return true;
    }

    scheduleExpiration(session);

    publish({
      status: "authenticated",
      session,
    });

    return true;
  }
}

export const authStore = createAuthStore();

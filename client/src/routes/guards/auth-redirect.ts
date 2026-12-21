import { paths } from "../paths";

export interface LoginRedirectState {
  readonly returnTo: string;
}

const DEFAULT_AUTHENTICATED_PATH = paths.coffee.dashboard;

const ALLOWED_RETURN_PATHS = new Set<string>([
  paths.coffee.dashboard,

  paths.account.profile,

  paths.account.security,

  paths.account.sessions,
]);

export function resolveSafeReturnPath(value: unknown): string {
  if (value === paths.coffee.root) {
    return paths.coffee.dashboard;
  }

  if (value === paths.account.root) {
    return paths.account.profile;
  }

  if (typeof value === "string" && ALLOWED_RETURN_PATHS.has(value)) {
    return value;
  }

  return DEFAULT_AUTHENTICATED_PATH;
}

export function createLoginRedirectState(pathname: string): LoginRedirectState {
  return {
    returnTo: resolveSafeReturnPath(pathname),
  };
}

export function readLoginRedirectState(state: unknown): string {
  if (typeof state !== "object" || state === null || Array.isArray(state)) {
    return DEFAULT_AUTHENTICATED_PATH;
  }

  const redirectState = state as Record<string, unknown>;

  return resolveSafeReturnPath(redirectState.returnTo);
}

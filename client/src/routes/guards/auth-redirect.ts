import { paths } from "../paths";

export interface LoginRedirectState {
  readonly returnTo: string;
}

const DEFAULT_AUTHENTICATED_PATH = paths.coffee.dashboard;

const ALLOWED_RETURN_PATHS = new Set<string>([
  paths.coffee.dashboard,

  paths.tenant.root,

  paths.account.profile,

  paths.account.security,

  paths.account.sessions,
  paths.tenant.invitations,
]);

const TENANT_RETURN_PATTERN =
  /^\/tenants\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})(?:\/(overview|members))?$/i;

export function resolveSafeReturnPath(value: unknown): string {
  if (value === paths.coffee.root) {
    return paths.coffee.dashboard;
  }

  if (value === paths.account.root) {
    return paths.account.profile;
  }

  if (typeof value !== "string") {
    return DEFAULT_AUTHENTICATED_PATH;
  }

  if (ALLOWED_RETURN_PATHS.has(value)) {
    return value;
  }

  const tenantMatch = TENANT_RETURN_PATTERN.exec(value);

  const tenantId = tenantMatch?.[1];

  const section = tenantMatch?.[2]?.toLowerCase();

  if (tenantId) {
    if (section === "members") {
      return paths.tenant.members(tenantId.toLowerCase());
    }

    return paths.tenant.overview(tenantId.toLowerCase());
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

const RESET_TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

export function readResetPasswordToken(hash: string): string | null {
  if (!hash.startsWith("#")) {
    return null;
  }

  const params = new URLSearchParams(hash.slice(1));

  const tokens = params.getAll("token");

  if (tokens.length !== 1) {
    return null;
  }

  const [token] = tokens;

  if (!token || !RESET_TOKEN_PATTERN.test(token)) {
    return null;
  }

  return token;
}

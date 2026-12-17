export const AUTH_PASSWORD_POLICY = {
  minLength: 12,
  maxUtf8Bytes: 72,
} as const;

export const AUTH_ACTION_TOKEN_POLICY = {
  length: 43,
  pattern: /^[A-Za-z0-9_-]{43}$/,
} as const;

export const AUTH_USER_POLICY = {
  emailMaxLength: 254,
  fullNameMinLength: 2,
  fullNameMaxLength: 150,
} as const;

export const AUTH_TOKEN_TYPE = "Bearer" as const;

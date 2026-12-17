import { AUTH_PASSWORD_POLICY } from "../constants/auth.constants";

const textEncoder = new TextEncoder();

export function getUtf8ByteLength(value: string): number {
  return textEncoder.encode(value).byteLength;
}

export function getUnicodeCodePointLength(value: string): number {
  return Array.from(value).length;
}

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

export function normalizeFullName(value: string): string {
  return value.trim();
}

export function isBlank(value: string): boolean {
  return value.trim().length === 0;
}

export function isPasswordWithinByteLimit(value: string): boolean {
  return getUtf8ByteLength(value) <= AUTH_PASSWORD_POLICY.maxUtf8Bytes;
}

export function hasMinimumPasswordLength(value: string): boolean {
  return getUnicodeCodePointLength(value) >= AUTH_PASSWORD_POLICY.minLength;
}

export interface ValidationError {
  field: string;
  message: string;
}

export interface ApiErrorResponse {
  success: false;
  code: string;
  message: string;
  path: string;
  errors: ValidationError[];
  timestamp: string;
}

export type ApiErrorKind =
  | "http"
  | "network"
  | "timeout"
  | "cancelled"
  | "invalid-response"
  | "unknown";

export interface ApiErrorOptions {
  kind: ApiErrorKind;
  code: string;
  message: string;
  status?: number;
  path?: string;
  errors?: readonly ValidationError[];
  timestamp?: string;
  retryAfterSeconds?: number;
}

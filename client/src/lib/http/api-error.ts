import type {
  ApiErrorKind,
  ApiErrorOptions,
  ValidationError,
} from "@/types/api";

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly code: string;
  readonly status: number | undefined;
  readonly path: string | undefined;
  readonly errors: readonly ValidationError[];
  readonly timestamp: string | undefined;
  readonly retryAfterSeconds: number | undefined;

  constructor(options: ApiErrorOptions) {
    super(options.message);

    this.name = "ApiError";
    this.kind = options.kind;
    this.code = options.code;
    this.status = options.status;
    this.path = options.path;
    this.errors = Object.freeze(
      (options.errors ?? []).map((error) => Object.freeze({ ...error })),
    );
    this.timestamp = options.timestamp;
    this.retryAfterSeconds = options.retryAfterSeconds;
  }

  get isUnauthorized(): boolean {
    return this.status === 401;
  }

  get isForbidden(): boolean {
    return this.status === 403;
  }

  get isValidationError(): boolean {
    return this.code === "VALIDATION_ERROR";
  }

  get isRateLimited(): boolean {
    return this.status === 429;
  }

  get isServerError(): boolean {
    return (
      this.status !== undefined && this.status >= 500 && this.status <= 599
    );
  }

  get isNetworkError(): boolean {
    return this.kind === "network";
  }

  get isTimeout(): boolean {
    return this.kind === "timeout";
  }

  get isCancelled(): boolean {
    return this.kind === "cancelled";
  }

  getFieldError(field: string): string | undefined {
    return this.errors.find((error) => error.field === field)?.message;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

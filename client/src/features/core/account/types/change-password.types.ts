export interface ChangePasswordRequest {
  readonly currentPassword: string;

  readonly newPassword: string;

  readonly confirmPassword: string;
}

export interface ChangePasswordResponse {
  readonly passwordChanged: true;

  readonly revokedSessions: number;

  readonly reauthenticationRequired: true;
}

export interface ChangePasswordOptions {
  readonly signal?: AbortSignal;
}

export type ChangePasswordField = keyof ChangePasswordRequest;

export type ChangePasswordFieldErrors = Partial<
  Record<ChangePasswordField, string>
>;

export type ChangePasswordErrorKind =
  | "validation"
  | "invalid-current-password"
  | "password-unchanged"
  | "password-mismatch"
  | "invalid-password"
  | "unauthorized"
  | "forbidden"
  | "rate-limit"
  | "rate-limit-unavailable"
  | "network"
  | "timeout"
  | "server"
  | "invalid-response"
  | "cancelled"
  | "unknown";

export interface ChangePasswordError {
  readonly kind: ChangePasswordErrorKind;

  readonly message: string;

  readonly fieldErrors: ChangePasswordFieldErrors;

  readonly outcome: "rejected" | "unknown";

  readonly retryAfterSeconds: number;
}

export type ChangePasswordResult =
  | {
      readonly status: "success";

      readonly data: ChangePasswordResponse;
    }
  | {
      readonly status: "failed";

      readonly error: ChangePasswordError;
    }
  | {
      readonly status: "busy";
    }
  | {
      readonly status: "not-ready";
    }
  | {
      readonly status: "cancelled";
    }
  | {
      readonly status: "session-changed";
    };

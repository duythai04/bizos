import type { UserProfile } from "./user-profile.types";

export interface UpdateProfileRequest {
  fullName: string;

  phoneNumber: string | null;
}

export type UpdateProfileResponse = UserProfile;

export type UpdateProfileField = keyof UpdateProfileRequest;

export type UpdateProfileFieldErrors = Partial<
  Record<UpdateProfileField, string>
>;

export type UpdateProfileErrorKind =
  | "validation"
  | "unauthorized"
  | "forbidden"
  | "rate-limit"
  | "network"
  | "timeout"
  | "server"
  | "invalid-response"
  | "cancelled"
  | "unknown";

export interface UpdateProfileError {
  readonly kind: UpdateProfileErrorKind;

  readonly message: string;

  readonly fieldErrors: UpdateProfileFieldErrors;

  readonly outcome: "rejected" | "unknown";
}

export type UpdateProfileResult =
  | {
      readonly status: "success";

      readonly profile: UpdateProfileResponse;
    }
  | {
      readonly status: "failed";

      readonly error: UpdateProfileError;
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

export interface UpdateProfileOptions {
  readonly signal?: AbortSignal;
}

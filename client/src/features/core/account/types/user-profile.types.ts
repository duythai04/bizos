import type { CurrentUser } from "../../auth/types/user.types";

export type UserProfile = Readonly<CurrentUser>;

export interface ProfileIdentity {
  readonly userPublicId: string;
  readonly sessionPublicId: string;
}

export type ProfileErrorKind =
  | "network"
  | "timeout"
  | "unauthorized"
  | "forbidden"
  | "rate-limit"
  | "server"
  | "invalid-response"
  | "unknown";

export interface ProfileError {
  readonly kind: ProfileErrorKind;
  readonly message: string;
}

export type ProfileLoadResult =
  | {
      readonly status: "success";
      readonly profile: UserProfile;
    }
  | {
      readonly status: "failed";
      readonly error: ProfileError;
    }
  | {
      readonly status: "cancelled";
    }
  | {
      readonly status: "session-changed";
    }
  | {
      readonly status: "not-ready";
    };

export type UserProfileState =
  | {
      readonly status: "idle";
    }
  | {
      readonly status: "loading";
      readonly identity: ProfileIdentity;
    }
  | {
      readonly status: "success";
      readonly identity: ProfileIdentity;
      readonly profile: UserProfile;
    }
  | {
      readonly status: "error";
      readonly identity: ProfileIdentity;
      readonly error: ProfileError;
    };

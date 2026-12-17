export type UserStatus =
  | "PENDING_VERIFICATION"
  | "ACTIVE"
  | "SUSPENDED"
  | "DISABLED";

export interface LoginUser {
  publicId: string;
  fullName: string;
  email: string;
  avatarUrl: string | null;
  status: UserStatus;
  emailVerified: boolean;
}

export interface CurrentUser extends LoginUser {
  phoneNumber: string | null;
  createdAt: string;
  lastLoginAt: string | null;
}

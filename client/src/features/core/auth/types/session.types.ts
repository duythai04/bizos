export type SessionStatus = "ACTIVE" | "REVOKED" | "EXPIRED";

export interface LoginSession {
  publicId: string;
  expiresAt: string;
}

export interface UserSession {
  publicId: string;
  ipAddress: string | null;
  userAgent: string | null;
  status: SessionStatus;
  current: boolean;
  createdAt: string;
  lastActivityAt: string;
  expiresAt: string;
}

export type SessionsResponse = UserSession[];

export interface SessionRevocationResponse {
  publicId: string;
  revoked: boolean;
  current: boolean;
}

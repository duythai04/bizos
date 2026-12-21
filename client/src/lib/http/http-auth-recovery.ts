export interface HttpRecoveryOptions {
  recoverUnauthorized?: boolean;
}

export interface HttpUnauthorizedRecoveryContext {
  readonly url: string;
  readonly accessToken: string;
}

export interface HttpUnauthorizedRecoveryAttempt {
  recover(): Promise<string | null>;

  canRetry(accessToken: string): boolean;
}

export type HttpUnauthorizedRecovery = (
  context: HttpUnauthorizedRecoveryContext,
) => HttpUnauthorizedRecoveryAttempt | null;

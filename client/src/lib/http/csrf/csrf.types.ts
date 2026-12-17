export interface CsrfToken {
  readonly headerName: string;
  readonly token: string;
}

export type CsrfTokenFetcher = () => Promise<unknown>;

export interface CsrfTokenManager {
  getToken(): Promise<CsrfToken>;

  refreshToken(): Promise<CsrfToken>;

  invalidate(): void;

  hasToken(): boolean;
}

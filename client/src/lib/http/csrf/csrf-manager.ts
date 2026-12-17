import { parseCsrfToken } from "./csrf.schema";

import type {
  CsrfToken,
  CsrfTokenFetcher,
  CsrfTokenManager,
} from "./csrf.types";

export function createCsrfTokenManager(
  fetchToken: CsrfTokenFetcher,
): CsrfTokenManager {
  let cachedToken: CsrfToken | null = null;

  let pendingRequest: Promise<CsrfToken> | null = null;

  let generation = 0;

  function getToken(): Promise<CsrfToken> {
    if (cachedToken !== null) {
      return Promise.resolve(cachedToken);
    }

    if (pendingRequest !== null) {
      return pendingRequest;
    }

    const requestGeneration = generation;

    const request: Promise<CsrfToken> = Promise.resolve()
      .then(fetchToken)
      .then(parseCsrfToken)
      .then((token) => {
        if (generation !== requestGeneration) {
          return getToken();
        }

        cachedToken = token;

        return token;
      })
      .finally(() => {
        if (pendingRequest === request) {
          pendingRequest = null;
        }
      });

    pendingRequest = request;

    return request;
  }

  function invalidate(): void {
    generation += 1;

    cachedToken = null;

    pendingRequest = null;
  }

  function refreshToken(): Promise<CsrfToken> {
    if (pendingRequest !== null) {
      return pendingRequest;
    }

    invalidate();

    return getToken();
  }

  function hasToken(): boolean {
    return cachedToken !== null;
  }

  return Object.freeze({
    getToken,
    refreshToken,
    invalidate,
    hasToken,
  });
}

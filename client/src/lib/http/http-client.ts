import axios from "axios";

import type { AxiosAdapter, AxiosRequestConfig } from "axios";

import { env } from "@/config/env";

import type { ApiResponse } from "@/types/api";

import type { HttpRequestConfig, HttpRequestOptions } from "./http.types";

import { ApiError } from "./api-error";

import { isApiResponse, isApiErrorResponse } from "./api-response.guards";

import { normalizeHttpError } from "./http-error";

import type {
  HttpRecoveryOptions,
  HttpUnauthorizedRecovery,
} from "./http-auth-recovery";

import {
  validateApiEndpoint,
  validateApiBaseUrl,
  createBearerAuthorization,
} from "./http-security";

import {
  CSRF_ENDPOINT,
  createCsrfTokenManager,
  requiresCsrfToken,
  shouldInvalidateCsrfToken,
  isInvalidCsrfError,
} from "./csrf";

interface HttpClientOptions {
  baseUrl: string;
  timeout: number;
  adapter?: AxiosAdapter;
}

export function createHttpClient(options: HttpClientOptions) {
  const baseURL = validateApiBaseUrl(options.baseUrl);

  const instance = axios.create({
    baseURL,
    timeout: options.timeout,
    withCredentials: true,
    allowAbsoluteUrls: false,
    withXSRFToken: false,

    headers: {
      Accept: "application/json",
    },

    ...(options.adapter ? { adapter: options.adapter } : {}),
  });

  async function executeRequest<TResponse>(
    config: AxiosRequestConfig,
  ): Promise<ApiResponse<TResponse>> {
    try {
      const response = await instance.request<unknown>(config);

      const responseData: unknown = response.data;

      if (isApiErrorResponse(responseData)) {
        throw new ApiError({
          kind: "http",
          status: response.status,
          code: responseData.code,
          message: responseData.message,
          path: responseData.path,
          errors: responseData.errors,
          timestamp: responseData.timestamp,
        });
      }

      if (!isApiResponse(responseData)) {
        throw new ApiError({
          kind: "invalid-response",
          code: "INVALID_API_RESPONSE",
          message: "Invalid response from server",
          status: response.status,
        });
      }

      return responseData as ApiResponse<TResponse>;
    } catch (error: unknown) {
      throw normalizeHttpError(error);
    }
  }

  const csrfManager = createCsrfTokenManager(async () => {
    const response = await executeRequest<unknown>({
      method: "GET",
      url: CSRF_ENDPOINT,
    });

    return response.data;
  });

  async function request<TResponse, TBody = unknown>(
    config: HttpRequestConfig<TBody> & HttpRecoveryOptions,
  ): Promise<ApiResponse<TResponse>> {
    try {
      const url = validateApiEndpoint(config.url);

      if (config.signal?.aborted) {
        throw new ApiError({
          kind: "cancelled",
          code: "REQUEST_CANCELLED",
          message: "Request cancelled",
        });
      }

      const requestConfig: AxiosRequestConfig<TBody> = {
        method: config.method,
        url,

        ...(config.data !== undefined ? { data: config.data } : {}),

        ...(config.params !== undefined ? { params: config.params } : {}),

        ...(config.signal !== undefined ? { signal: config.signal } : {}),
      };

      const headers: Record<string, string> = {};

      if (config.accessToken !== undefined) {
        headers.Authorization = createBearerAuthorization(config.accessToken);
      }

      const csrfRequired = requiresCsrfToken(config.method);

      if (csrfRequired) {
        const csrfToken = await csrfManager.getToken();

        if (config.signal?.aborted) {
          throw new ApiError({
            kind: "cancelled",
            code: "REQUEST_CANCELLED",
            message: "Request cancelled",
          });
        }

        headers[csrfToken.headerName] = csrfToken.token;
      }

      if (Object.keys(headers).length > 0) {
        requestConfig.headers = headers;
      }

      const recovery =
        config.recoverUnauthorized === true &&
        config.method === "GET" &&
        config.data === undefined &&
        config.accessToken !== undefined
          ? unauthorizedRecovery?.({
              url,
              accessToken: config.accessToken,
            })
          : null;

      try {
        return await executeRequest<TResponse>(requestConfig);
      } catch (error: unknown) {
        if (isInvalidCsrfError(error)) {
          csrfManager.invalidate();
        }

        if (
          !recovery ||
          !(error instanceof ApiError) ||
          error.status !== 401 ||
          error.code !== "UNAUTHORIZED"
        ) {
          throw error;
        }

        if (config.signal?.aborted) {
          throw new ApiError({
            kind: "cancelled",
            code: "REQUEST_CANCELLED",
            message: "Request cancelled",
          });
        }

        const replacement = await recovery.recover().catch(() => null);

        if (config.signal?.aborted) {
          throw new ApiError({
            kind: "cancelled",
            code: "REQUEST_CANCELLED",
            message: "Request cancelled",
          });
        }

        if (
          !replacement ||
          replacement === config.accessToken ||
          !recovery.canRetry(replacement)
        ) {
          throw error;
        }

        return await executeRequest<TResponse>({
          ...requestConfig,

          headers: {
            ...headers,
            Authorization: createBearerAuthorization(replacement),
          },
        });
      } finally {
        if (csrfRequired && shouldInvalidateCsrfToken(url)) {
          csrfManager.invalidate();
        }
      }
    } catch (error: unknown) {
      throw normalizeHttpError(error);
    }
  }

  function get<TResponse>(
    url: string,
    options: HttpRequestOptions & HttpRecoveryOptions = {},
  ): Promise<ApiResponse<TResponse>> {
    return request<TResponse>({
      ...options,
      method: "GET",
      url,
    });
  }

  let unauthorizedRecovery: HttpUnauthorizedRecovery | undefined;

  function setUnauthorizedRecovery(
    handler: HttpUnauthorizedRecovery,
  ): () => void {
    unauthorizedRecovery = handler;

    return () => {
      if (unauthorizedRecovery === handler) {
        unauthorizedRecovery = undefined;
      }
    };
  }

  function post<TResponse, TBody = unknown>(
    url: string,
    data?: TBody,
    options: HttpRequestOptions = {},
  ): Promise<ApiResponse<TResponse>> {
    return request<TResponse, TBody>({
      ...options,
      method: "POST",
      url,
      ...(data !== undefined ? { data } : {}),
    });
  }

  function put<TResponse, TBody = unknown>(
    url: string,
    data: TBody,
    options: HttpRequestOptions = {},
  ): Promise<ApiResponse<TResponse>> {
    return request<TResponse, TBody>({
      ...options,
      method: "PUT",
      url,
      data,
    });
  }

  function patch<TResponse, TBody = unknown>(
    url: string,
    data: TBody,
    options: HttpRequestOptions = {},
  ): Promise<ApiResponse<TResponse>> {
    return request<TResponse, TBody>({
      ...options,
      method: "PATCH",
      url,
      data,
    });
  }

  function remove<TResponse>(
    url: string,
    options: HttpRequestOptions = {},
  ): Promise<ApiResponse<TResponse>> {
    return request<TResponse>({
      ...options,
      method: "DELETE",
      url,
    });
  }

  return Object.freeze({
    request,
    get,
    post,
    put,
    patch,
    delete: remove,
    invalidateCsrfToken: csrfManager.invalidate,
    setUnauthorizedRecovery,
  });
}

export const httpClient = createHttpClient({
  baseUrl: env.apiBaseUrl,
  timeout: env.apiTimeout,
});

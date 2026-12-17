import axios from "axios";

import type { AxiosAdapter, AxiosRequestConfig } from "axios";

import { env } from "@/config/env";

import type { ApiResponse } from "@/types/api";

import type { HttpRequestConfig, HttpRequestOptions } from "./http.types";

import { ApiError } from "./api-error";

import { isApiResponse, isApiErrorResponse } from "./api-response.guards";

import { normalizeHttpError } from "./http-error";

import { validateApiEndpoint, validateApiBaseUrl } from "./http-security";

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

  async function request<TResponse, TBody = unknown>(
    config: HttpRequestConfig<TBody>,
  ): Promise<ApiResponse<TResponse>> {
    try {
      const url = validateApiEndpoint(config.url);

      const requestConfig: AxiosRequestConfig<TBody> = {
        method: config.method,
        url,

        ...(config.data !== undefined ? { data: config.data } : {}),

        ...(config.params !== undefined ? { params: config.params } : {}),

        ...(config.signal !== undefined ? { signal: config.signal } : {}),
      };

      const response = await instance.request<unknown>(requestConfig);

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

  function get<TResponse>(
    url: string,
    options: HttpRequestOptions = {},
  ): Promise<ApiResponse<TResponse>> {
    return request<TResponse>({
      ...options,
      method: "GET",
      url,
    });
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
  });
}

export const httpClient = createHttpClient({
  baseUrl: env.apiBaseUrl,
  timeout: env.apiTimeout,
});

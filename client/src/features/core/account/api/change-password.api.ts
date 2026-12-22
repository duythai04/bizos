import { ApiError } from "@/lib/http/api-error";

import { httpClient } from "@/lib/http/http-client";

import { ACCOUNT_ENDPOINTS } from "./account.endpoints";

import { changePasswordRequestSchema } from "../schemas/change-password.schema";

import { parseChangePasswordResponse } from "../schemas/change-password-response.schema";

import type {
  ChangePasswordRequest,
  ChangePasswordResponse,
  ChangePasswordOptions,
} from "../types/change-password.types";

type ChangePasswordHttpClient = Pick<
  typeof httpClient,
  "post" | "invalidateCsrfToken"
>;

export function createChangePasswordApi(client: ChangePasswordHttpClient) {
  async function changePassword(
    data: ChangePasswordRequest,

    accessToken: string,

    options: ChangePasswordOptions = {},
  ): Promise<ChangePasswordResponse> {
    const parsed = changePasswordRequestSchema.safeParse(data);

    if (!parsed.success) {
      throw new ApiError({
        kind: "unknown",

        code: "VALIDATION_ERROR",

        message: "Invalid change password request",

        errors: parsed.error.issues.map((issue) => ({
          field: issue.path.map(String).join("."),

          message: issue.message,
        })),
      });
    }

    try {
      const response = await client.post<unknown, ChangePasswordRequest>(
        ACCOUNT_ENDPOINTS.changePassword,

        parsed.data,

        {
          ...options,

          accessToken,
        },
      );

      if (response.code !== "PASSWORD_CHANGED") {
        throw new ApiError({
          kind: "invalid-response",

          code: "INVALID_CHANGE_PASSWORD_RESPONSE",

          message: "Unexpected change password response",
        });
      }

      return parseChangePasswordResponse(response.data);
    } finally {
      client.invalidateCsrfToken();
    }
  }

  return Object.freeze({
    changePassword,
  });
}

export const changePasswordApi = createChangePasswordApi(httpClient);

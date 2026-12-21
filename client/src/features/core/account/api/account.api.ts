import { ApiError } from "@/lib/http/api-error";

import { httpClient } from "@/lib/http/http-client";

import { ACCOUNT_ENDPOINTS } from "./account.endpoints";

import { updateProfileRequestSchema } from "../schemas/update-profile.schema";

import { parseUpdateProfileResponse } from "../schemas/account-response.schemas";

import type {
  UpdateProfileRequest,
  UpdateProfileResponse,
} from "../types/update-profile.types";

type AccountHttpClient = Pick<typeof httpClient, "put">;

interface AccountRequestOptions {
  signal?: AbortSignal;
}

export function createAccountApi(client: AccountHttpClient) {
  async function updateProfile(
    data: UpdateProfileRequest,

    accessToken: string,

    options: AccountRequestOptions = {},
  ): Promise<UpdateProfileResponse> {
    const parsed = updateProfileRequestSchema.safeParse(data);

    if (!parsed.success) {
      throw new ApiError({
        kind: "unknown",

        code: "VALIDATION_ERROR",

        message: "Invalid profile update request",

        errors: parsed.error.issues.map((issue) => ({
          field: issue.path.map(String).join("."),

          message: issue.message,
        })),
      });
    }

    const response = await client.put<unknown, UpdateProfileRequest>(
      ACCOUNT_ENDPOINTS.updateProfile,

      parsed.data,

      {
        ...options,

        accessToken,
      },
    );

    if (response.code !== "PROFILE_UPDATED") {
      throw new ApiError({
        kind: "invalid-response",

        code: "INVALID_PROFILE_RESPONSE",

        message: "Unexpected profile update response",
      });
    }

    const profile = parseUpdateProfileResponse(response.data);

    if (
      profile.fullName !== parsed.data.fullName ||
      profile.phoneNumber !== parsed.data.phoneNumber
    ) {
      throw new ApiError({
        kind: "invalid-response",

        code: "INVALID_PROFILE_RESPONSE",

        message: "Unexpected updated profile data",
      });
    }

    return profile;
  }

  return Object.freeze({
    updateProfile,
  });
}

export const accountApi = createAccountApi(httpClient);

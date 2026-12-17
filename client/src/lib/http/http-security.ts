import { ApiError } from "./api-error";

function invalidUrl(): ApiError {
  return new ApiError({
    kind: "unknown",
    code: "INVALID_REQUEST_URL",
    message: "Invalid API request URL",
  });
}

export function validateApiEndpoint(endpoint: string): string {
  if (
    typeof endpoint !== "string" ||
    endpoint.length === 0 ||
    endpoint !== endpoint.trim()
  ) {
    throw invalidUrl();
  }

  if (!endpoint.startsWith("/") || endpoint.startsWith("//")) {
    throw invalidUrl();
  }

  if (
    endpoint.includes("\\") ||
    endpoint.includes("?") ||
    endpoint.includes("#") ||
    /[\u0000-\u0020\u007f]/.test(endpoint)
  ) {
    throw invalidUrl();
  }

  for (const segment of endpoint.split("/")) {
    let decoded: string;

    try {
      decoded = decodeURIComponent(segment);
    } catch {
      throw invalidUrl();
    }

    if (
      decoded === "." ||
      decoded === ".." ||
      decoded.includes("/") ||
      decoded.includes("\\") ||
      decoded.includes("%") ||
      /[\u0000-\u0020\u007f]/.test(decoded)
    ) {
      throw invalidUrl();
    }
  }

  return endpoint;
}

export function validateApiBaseUrl(baseUrl: string): string {
  const normalized = baseUrl.replace(/\/+$/, "");

  if (normalized !== "/api/v1") {
    throw new ApiError({
      kind: "unknown",
      code: "INVALID_API_BASE_URL",
      message: "Invalid API base URL",
    });
  }

  return normalized;
}

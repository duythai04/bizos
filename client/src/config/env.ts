import { z } from "zod";

const envSchema = z.object({
  VITE_APP_NAME: z.string().min(1),

  VITE_APP_VERSION: z.string().min(1),

  VITE_APP_ENV: z.enum(["development", "production", "test"]),

  VITE_API_BASE_URL: z.string().min(1),

  VITE_API_TIMEOUT: z.coerce.number().int().positive(),

  VITE_ENABLE_DEBUG: z
    .enum(["true", "false"])
    .transform((value) => value === "true"),
});

const result = envSchema.safeParse(import.meta.env);

if (!result.success) {
  throw new Error(`Invalid environment configuration: ${result.error.message}`);
}

export const env = Object.freeze({
  appName: result.data.VITE_APP_NAME,
  appVersion: result.data.VITE_APP_VERSION,
  appEnv: result.data.VITE_APP_ENV,
  apiBaseUrl: result.data.VITE_API_BASE_URL,
  apiTimeout: result.data.VITE_API_TIMEOUT,
  enableDebug: result.data.VITE_ENABLE_DEBUG,
  isDevelopment: result.data.VITE_APP_ENV === "development",
  isProduction: result.data.VITE_APP_ENV === "production",
  isTest: result.data.VITE_APP_ENV === "test",
});

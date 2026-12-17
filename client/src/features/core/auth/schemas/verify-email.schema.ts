import { z } from "zod";

import { actionTokenSchema } from "./auth-field.schemas";

export const verifyEmailSchema = z.object({
  token: actionTokenSchema,
});

export type VerifyEmailFormInput = z.input<typeof verifyEmailSchema>;

export type VerifyEmailFormValues = z.output<typeof verifyEmailSchema>;

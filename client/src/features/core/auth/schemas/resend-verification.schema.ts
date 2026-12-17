import { z } from "zod";

import { emailSchema } from "./auth-field.schemas";

export const resendVerificationSchema = z.object({
  email: emailSchema,
});

export type ResendVerificationFormInput = z.input<
  typeof resendVerificationSchema
>;

export type ResendVerificationFormValues = z.output<
  typeof resendVerificationSchema
>;

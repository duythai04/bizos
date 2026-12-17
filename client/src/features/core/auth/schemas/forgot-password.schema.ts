import { z } from "zod";

import { emailSchema } from "./auth-field.schemas";

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export type ForgotPasswordFormInput = z.input<typeof forgotPasswordSchema>;

export type ForgotPasswordFormValues = z.output<typeof forgotPasswordSchema>;

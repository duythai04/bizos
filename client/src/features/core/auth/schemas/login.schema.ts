import { z } from "zod";

import { emailSchema, loginPasswordSchema } from "./auth-field.schemas";

export const loginSchema = z.object({
  email: emailSchema,
  password: loginPasswordSchema,
});

export type LoginFormInput = z.input<typeof loginSchema>;

export type LoginFormValues = z.output<typeof loginSchema>;

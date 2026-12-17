import { useEffect, useRef, useState } from "react";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { authApi } from "../api";

import {
  registerSchema,
  type RegisterFormInput,
  type RegisterFormValues,
} from "../schemas";

import type { RegisterResponse } from "../types";

import {
  mapRegisterError,
  type RegisterField,
} from "../utils/register-error.utils";

const defaultValues: RegisterFormInput = {
  fullName: "",
  email: "",
  password: "",
  confirmPassword: "",
};

export function useRegisterForm() {
  const [serverError, setServerError] = useState<string | null>(null);

  const [registeredUser, setRegisteredUser] = useState<RegisterResponse | null>(
    null,
  );

  const pendingRef = useRef(false);

  const controllerRef = useRef<AbortController | null>(null);

  const form = useForm<RegisterFormInput, unknown, RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues,
    mode: "onBlur",
    reValidateMode: "onChange",
    shouldFocusError: true,
  });

  useEffect(() => {
    return () => {
      controllerRef.current?.abort();
    };
  }, []);

  const onSubmit = form.handleSubmit(async (values) => {
    if (pendingRef.current) {
      return;
    }

    pendingRef.current = true;

    setServerError(null);
    form.clearErrors();

    const controller = new AbortController();

    controllerRef.current = controller;

    try {
      const response = await authApi.register(values, {
        signal: controller.signal,
      });

      if (controller.signal.aborted) {
        return;
      }

      form.reset(defaultValues);

      setRegisteredUser(response);
    } catch (error: unknown) {
      if (controller.signal.aborted) {
        return;
      }

      const mappedError = mapRegisterError(error);

      setServerError(mappedError.message);

      const fieldErrors = Object.entries(mappedError.fieldErrors) as [
        RegisterField,
        string,
      ][];

      for (const [field, message] of fieldErrors) {
        form.setError(field, {
          type: "server",
          message,
        });
      }

      if (fieldErrors.length > 0) {
        form.setFocus(fieldErrors[0][0]);
      }
    } finally {
      if (controllerRef.current === controller) {
        controllerRef.current = null;
      }

      pendingRef.current = false;
    }
  });

  return {
    form,
    onSubmit,
    serverError,
    registeredUser,
    isSubmitting: form.formState.isSubmitting,
  };
}

import { useEffect, useRef, useState } from "react";

import { useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import { authApi } from "../api";

import { resendVerificationSchema } from "../schemas";

import type { ResendVerificationRequest } from "../types";

import type {
  ResendVerificationState,
  ResendVerificationFailure,
} from "../types/resend-verification.types";

import {
  RESEND_VERIFICATION_POLICY,
  RESEND_VERIFICATION_MESSAGES,
} from "../constants/resend-verification.constants";

import { mapResendVerificationError } from "../utils/resend-verification-error.utils";

import { useCountdown } from "./useCountdown";

export function useResendVerificationForm() {
  const [state, setState] = useState<ResendVerificationState>("idle");

  const [failure, setFailure] = useState<ResendVerificationFailure | null>(
    null,
  );

  const [submittedEmail, setSubmittedEmail] = useState("");

  const pendingRef = useRef(false);

  const controllerRef = useRef<AbortController | null>(null);

  const countdown = useCountdown();

  const form = useForm<ResendVerificationRequest>({
    resolver: zodResolver(resendVerificationSchema),

    defaultValues: {
      email: "",
    },

    mode: "onSubmit",
    reValidateMode: "onChange",
  });

  useEffect(() => {
    return () => {
      controllerRef.current?.abort();
    };
  }, []);

  async function submit(data: ResendVerificationRequest) {
    if (pendingRef.current || countdown.isBlocked()) {
      return;
    }

    pendingRef.current = true;

    const controller = new AbortController();

    controllerRef.current = controller;

    setFailure(null);
    setState("submitting");

    form.clearErrors();

    try {
      const response = await authApi.resendVerification(data, {
        signal: controller.signal,
      });

      if (controller.signal.aborted) {
        return;
      }

      if (!response.accepted) {
        setFailure({
          reason: "unexpected",
          message: RESEND_VERIFICATION_MESSAGES.unexpected,
        });

        setState("error");

        return;
      }

      setSubmittedEmail(data.email);

      countdown.start(RESEND_VERIFICATION_POLICY.cooldownSeconds);

      setState("success");
    } catch (error: unknown) {
      if (controller.signal.aborted) {
        return;
      }

      const mappedFailure = mapResendVerificationError(error);

      if (mappedFailure.cooldownSeconds !== undefined) {
        countdown.start(mappedFailure.cooldownSeconds);
      }

      if (mappedFailure.fieldError) {
        form.setError(
          "email",
          {
            type: "server",
            message: mappedFailure.fieldError,
          },
          {
            shouldFocus: true,
          },
        );
      }

      setFailure(mappedFailure);
      setState("error");
    } finally {
      if (controllerRef.current === controller) {
        controllerRef.current = null;
      }

      pendingRef.current = false;
    }
  }

  const handleSubmit = form.handleSubmit(submit);

  function resend() {
    if (
      state !== "success" ||
      !submittedEmail ||
      pendingRef.current ||
      countdown.isBlocked()
    ) {
      return;
    }

    void submit({
      email: submittedEmail,
    });
  }

  function editEmail() {
    if (pendingRef.current || countdown.isBlocked()) {
      return;
    }

    setFailure(null);
    setState("idle");

    form.reset({
      email: submittedEmail || form.getValues("email"),
    });

    setSubmittedEmail("");
  }

  const isSubmitting = state === "submitting" || form.formState.isSubmitting;

  return {
    form,
    state,
    failure,
    submittedEmail,

    isSubmitting,

    isCoolingDown: countdown.isActive,

    remainingSeconds: countdown.remainingSeconds,

    canSubmit: !isSubmitting && !countdown.isActive,

    handleSubmit,
    resend,
    editEmail,
  };
}

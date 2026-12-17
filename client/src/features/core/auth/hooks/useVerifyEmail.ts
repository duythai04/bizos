import { useEffect, useRef, useState } from "react";

import { useLocation, useNavigate } from "react-router-dom";

import { authApi } from "../api";

import { verifyEmailSchema } from "../schemas";

import { extractVerificationToken } from "../utils/verification-token.utils";

import { mapVerificationError } from "../utils/verification-error.utils";

import type {
  VerificationState,
  VerificationFailure,
} from "../types/verification.types";

export function useVerifyEmail() {
  const location = useLocation();
  const navigate = useNavigate();

  const [state, setState] = useState<VerificationState>("initializing");

  const [failure, setFailure] = useState<VerificationFailure | null>(null);

  const tokenRef = useRef<string | null>(null);

  const initializedRef = useRef(false);

  const pendingRef = useRef(false);

  const controllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (initializedRef.current) {
      return;
    }

    initializedRef.current = true;

    const result = extractVerificationToken(location.hash);

    if (location.hash || location.search) {
      void navigate(
        {
          pathname: location.pathname,
          search: "",
          hash: "",
        },
        {
          replace: true,
          state: null,
          preventScrollReset: true,
        },
      );
    }

    if (!result.valid) {
      tokenRef.current = null;

      setFailure({
        reason: result.reason,
        message:
          result.reason === "missing-token"
            ? "Không tìm thấy mã xác thực. Vui lòng mở liên kết trong email đăng ký."
            : "Liên kết xác thực không đúng định dạng.",
        retryable: false,
      });

      setState("invalid");

      return;
    }

    const parsed = verifyEmailSchema.safeParse({
      token: result.token,
    });

    if (!parsed.success) {
      tokenRef.current = null;

      setFailure({
        reason: "malformed-token",
        message: "Mã xác thực không đúng định dạng.",
        retryable: false,
      });

      setState("invalid");

      return;
    }

    tokenRef.current = parsed.data.token;

    setState("ready");
  }, [location.hash, location.search, location.pathname, navigate]);

  useEffect(() => {
    return () => {
      controllerRef.current?.abort();
    };
  }, []);

  async function verify() {
    if (
      pendingRef.current ||
      !tokenRef.current ||
      (state !== "ready" && !(state === "error" && failure?.retryable))
    ) {
      return;
    }

    pendingRef.current = true;

    const controller = new AbortController();

    controllerRef.current = controller;

    setFailure(null);
    setState("verifying");

    try {
      const response = await authApi.verifyEmail(
        {
          token: tokenRef.current,
        },
        {
          signal: controller.signal,
        },
      );

      if (controller.signal.aborted) {
        return;
      }

      tokenRef.current = null;

      if (!response.emailVerified || response.status !== "ACTIVE") {
        setFailure({
          reason: "unexpected",
          message:
            "Không thể xác nhận trạng thái kích hoạt tài khoản. Vui lòng thử đăng nhập.",
          retryable: false,
        });

        setState("error");

        return;
      }

      setState("success");
    } catch (error: unknown) {
      if (controller.signal.aborted) {
        return;
      }

      const mappedFailure = mapVerificationError(error);

      if (!mappedFailure.retryable) {
        tokenRef.current = null;
      }

      setFailure(mappedFailure);

      setState(mappedFailure.reason === "invalid-token" ? "invalid" : "error");
    } finally {
      if (controllerRef.current === controller) {
        controllerRef.current = null;
      }

      pendingRef.current = false;
    }
  }

  return {
    state,
    failure,
    verify,
    isVerifying: state === "verifying",
  };
}

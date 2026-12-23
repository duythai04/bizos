import { useCallback, useEffect, useRef, useState } from "react";

import { ApiError } from "@/lib/http/api-error";

import { useAuthStatus } from "../../auth/hooks/useAuthState";

import { authStore } from "../../auth/stores/auth.store";

import { tenantStore } from "../stores/tenant.store";

import {
  getTenantIdentity,
  isSameTenantIdentity,
} from "../utils/tenant-identity";

type ResourceStatus = "idle" | "loading" | "success" | "error";

interface ResourceState<T> {
  status: ResourceStatus;

  data: T | null;

  errorMessage: string | null;
}

type ResourceReader<T> = (
  accessToken: string,

  signal: AbortSignal,
) => Promise<T>;

type ResourceMutation = (
  accessToken: string,

  signal: AbortSignal,
) => Promise<unknown>;

function getOperationError(error: unknown): string {
  if (error instanceof ApiError) {
    switch (error.status) {
      case 401:
        return "Phiên đăng nhập không còn hợp lệ.";

      case 403:
        return "Bạn không có quyền thực hiện thao tác này.";

      case 404:
        return "Dữ liệu không tồn tại hoặc không còn quyền truy cập.";

      case 409:
        return "Dữ liệu đã thay đổi hoặc thao tác bị trùng lặp.";

      case 429:
        return "Bạn thao tác quá nhanh. Vui lòng thử lại sau.";
    }
  }

  return "Không thể thực hiện yêu cầu. Vui lòng thử lại.";
}

export function useTenantResource<T>(
  read: ResourceReader<T>,

  tenantId: string | null = null,
) {
  const authStatus = useAuthStatus();

  const identityRef = useRef(getTenantIdentity(authStore.getState()));

  const pendingRequest = useRef<AbortController | null>(null);

  const mounted = useRef(true);

  const [state, setState] = useState<ResourceState<T>>({
    status: "idle",

    data: null,

    errorMessage: null,
  });

  const [mutating, setMutating] = useState(false);

  const [mutationError, setMutationError] = useState<string | null>(null);

  const [notice, setNotice] = useState<string | null>(null);

  const isScopeCurrent = useCallback((): boolean => {
    const identity = getTenantIdentity(authStore.getState());

    if (
      !mounted.current ||
      !identityRef.current ||
      !isSameTenantIdentity(identityRef.current, identity)
    ) {
      return false;
    }

    if (tenantId === null) {
      return true;
    }

    const tenantState = tenantStore.getState();

    return (
      tenantState.status === "success" &&
      tenantState.activeTenantId === tenantId &&
      isSameTenantIdentity(identity, tenantState.identity)
    );
  }, [tenantId]);

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;

      pendingRequest.current?.abort();

      pendingRequest.current = null;
    };
  }, []);

  const reload = useCallback(async () => {
    if (
      pendingRequest.current ||
      !isScopeCurrent() ||
      authStore.getState().status !== "authenticated"
    ) {
      return;
    }

    const accessToken = authStore.getAccessToken();

    if (!accessToken) {
      return;
    }

    const controller = new AbortController();

    pendingRequest.current = controller;

    const isCurrent = () =>
      pendingRequest.current === controller &&
      !controller.signal.aborted &&
      isScopeCurrent();

    setState({
      status: "loading",

      data: null,

      errorMessage: null,
    });

    try {
      const data = await read(accessToken, controller.signal);

      if (!isCurrent()) {
        return;
      }

      setState({
        status: "success",

        data,

        errorMessage: null,
      });
    } catch (error: unknown) {
      if (isCurrent()) {
        setState({
          status: "error",

          data: null,

          errorMessage: getOperationError(error),
        });
      }
    } finally {
      if (pendingRequest.current === controller) {
        pendingRequest.current = null;
      }
    }
  }, [read, isScopeCurrent]);

  useEffect(() => {
    if (
      authStatus === "authenticated" &&
      !mutating &&
      (state.status === "idle" ||
        (state.status === "loading" && !pendingRequest.current))
    ) {
      void reload();
    }
  }, [authStatus, state.status, mutating, reload]);

  async function mutate(
    operation: ResourceMutation,

    successMessage: string,

    onSuccess?: () => void,
  ): Promise<void> {
    if (
      pendingRequest.current ||
      state.status !== "success" ||
      !isScopeCurrent() ||
      authStore.getState().status !== "authenticated"
    ) {
      return;
    }

    const accessToken = authStore.getAccessToken();

    if (!accessToken) {
      return;
    }

    const controller = new AbortController();

    pendingRequest.current = controller;

    const isCurrent = () =>
      pendingRequest.current === controller &&
      !controller.signal.aborted &&
      isScopeCurrent();

    setMutating(true);

    setMutationError(null);

    setNotice(null);

    try {
      await operation(accessToken, controller.signal);

      if (!isCurrent()) {
        return;
      }

      setNotice(successMessage);

      onSuccess?.();

      setState({
        status: "idle",

        data: null,

        errorMessage: null,
      });
    } catch (error: unknown) {
      if (!isCurrent()) {
        return;
      }

      setMutationError(getOperationError(error));

      setState({
        status: "idle",

        data: null,

        errorMessage: null,
      });
    } finally {
      if (pendingRequest.current === controller) {
        const current = isCurrent();

        pendingRequest.current = null;

        if (current) {
          setMutating(false);
        }
      }
    }
  }

  return {
    state,

    reload,

    mutate,

    mutating,

    mutationError,

    notice,

    busy:
      mutating || state.status === "loading" || authStatus !== "authenticated",
  };
}

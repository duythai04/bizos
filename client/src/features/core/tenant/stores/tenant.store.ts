import { authStore } from "../../auth/stores/auth.store";

import { tenantApi } from "../api";

import type {
  TenantIdentity,
  TenantLoadResult,
  TenantState,
} from "../types/tenant-state.types";

import {
  getTenantIdentity,
  isSameTenantIdentity,
} from "../utils/tenant-identity";

type Listener = () => void;

type TenantAuthSource = Pick<
  typeof authStore,
  "getState" | "getAccessToken" | "subscribe"
>;

type TenantApiSource = Pick<typeof tenantApi, "getMyTenants">;

interface PendingTenantRequest {
  controller: AbortController;

  promise: Promise<TenantLoadResult>;
}

function createInitialState(
  identity: TenantIdentity | null = null,
): TenantState {
  return {
    identity,

    status: "idle",

    tenants: [],

    activeTenantId: null,

    errorMessage: null,
  };
}

export function createTenantStore(
  auth: TenantAuthSource,
  api: TenantApiSource,
) {
  const initialState = createInitialState();

  let state = createInitialState(getTenantIdentity(auth.getState()));

  let pendingRequest: PendingTenantRequest | null = null;

  let disposed = false;

  const listeners = new Set<Listener>();

  function getState(): TenantState {
    return state;
  }

  function getInitialState(): TenantState {
    return initialState;
  }

  function subscribe(listener: Listener) {
    listeners.add(listener);

    return () => {
      listeners.delete(listener);
    };
  }

  function publish(nextState: TenantState): void {
    state = nextState;

    listeners.forEach((listener) => {
      listener();
    });
  }

  function cancelPendingRequest(): void {
    const request = pendingRequest;

    pendingRequest = null;

    request?.controller.abort();
  }

  function synchronizeIdentity(): void {
    const identity = getTenantIdentity(auth.getState());

    if (isSameTenantIdentity(state.identity, identity)) {
      return;
    }

    cancelPendingRequest();

    publish(createInitialState(identity));
  }

  const unsubscribeAuth = auth.subscribe(synchronizeIdentity);

  function loadTenants(): Promise<TenantLoadResult> {
    if (disposed) {
      return Promise.resolve("ignored");
    }

    synchronizeIdentity();

    if (pendingRequest) {
      return pendingRequest.promise;
    }

    const authState = auth.getState();

    const identity = state.identity;

    const accessToken = auth.getAccessToken();

    if (authState.status !== "authenticated" || !identity || !accessToken) {
      return Promise.resolve("ignored");
    }

    const requestAccessToken: string = accessToken;

    const previousActiveId = state.activeTenantId;

    const controller = new AbortController();

    function isCurrentRequest(): boolean {
      return (
        pendingRequest?.controller === controller &&
        !controller.signal.aborted &&
        isSameTenantIdentity(identity, getTenantIdentity(auth.getState()))
      );
    }

    async function execute(): Promise<TenantLoadResult> {
      if (!isCurrentRequest()) {
        return "ignored";
      }

      try {
        const tenants = await api.getMyTenants(requestAccessToken, {
          signal: controller.signal,
        });

        if (!isCurrentRequest()) {
          return "ignored";
        }

        const activeTenantId = tenants.some(
          (tenant) =>
            tenant.publicId === previousActiveId && tenant.status === "ACTIVE",
        )
          ? previousActiveId
          : null;

        publish({
          identity,

          status: "success",

          tenants,

          activeTenantId,

          errorMessage: null,
        });

        return "loaded";
      } catch {
        if (!isCurrentRequest()) {
          return "ignored";
        }

        publish({
          identity,

          status: "error",

          tenants: [],

          activeTenantId: null,

          errorMessage:
            "Không thể tải danh sách doanh nghiệp. Vui lòng thử lại.",
        });

        return "failed";
      }
    }

    const promise = Promise.resolve()
      .then(execute)
      .finally(() => {
        if (pendingRequest?.controller === controller) {
          pendingRequest = null;
        }
      });

    pendingRequest = {
      controller,

      promise,
    };

    publish({
      ...state,

      status: "loading",

      errorMessage: null,
    });

    return promise;
  }

  function selectTenant(tenantId: string): boolean {
    if (disposed) {
      return false;
    }

    synchronizeIdentity();

    if (
      !state.identity ||
      state.status !== "success" ||
      auth.getState().status !== "authenticated" ||
      !auth.getAccessToken()
    ) {
      return false;
    }

    const tenant = state.tenants.find(
      (item) => item.publicId === tenantId && item.status === "ACTIVE",
    );

    if (!tenant) {
      return false;
    }

    if (state.activeTenantId === tenantId) {
      return true;
    }

    publish({
      ...state,

      activeTenantId: tenantId,
    });

    return true;
  }

  function clearActiveTenant(): void {
    if (disposed || !state.activeTenantId) {
      return;
    }

    // không giữ lại lựa chọn cũ từ request đang tải
    if (pendingRequest) {
      cancelPendingRequest();

      publish({
        ...state,

        status: "idle",

        activeTenantId: null,
      });

      return;
    }

    publish({
      ...state,

      activeTenantId: null,
    });
  }

  function invalidateTenants(): void {
    if (disposed) {
      return;
    }

    synchronizeIdentity();

    cancelPendingRequest();

    publish(createInitialState(state.identity));
  }

  function dispose(): void {
    if (disposed) {
      return;
    }

    disposed = true;

    unsubscribeAuth();

    cancelPendingRequest();

    publish(createInitialState());

    listeners.clear();
  }

  return {
    getState,

    getInitialState,

    subscribe,

    loadTenants,

    selectTenant,

    clearActiveTenant,

    invalidateTenants,

    dispose,
  };
}

export const tenantStore = createTenantStore(authStore, tenantApi);

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    tenantStore.dispose();
  });
}

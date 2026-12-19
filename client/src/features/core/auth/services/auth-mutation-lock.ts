const AUTH_MUTATION_LOCK_NAME = "bizos:auth:mutation:v1";

function getBrowserLockManager(): LockManager | undefined {
  if (typeof navigator === "undefined") {
    return undefined;
  }

  const manager = navigator.locks;

  if (!manager || typeof manager.request !== "function") {
    return undefined;
  }

  return manager;
}

export function hasCrossTabAuthLock(): boolean {
  return getBrowserLockManager() !== undefined;
}

export function createAuthMutationLock(
  resolveLockManager = getBrowserLockManager,
) {
  let queue: Promise<void> = Promise.resolve();

  async function run<T>(
    operation: () => Promise<T>,
    signal?: AbortSignal,
  ): Promise<T> {
    if (signal?.aborted) {
      return Promise.reject(
        new DOMException("Request cancelled", "AbortError"),
      );
    }

    async function execute(): Promise<T> {
      if (signal?.aborted) {
        throw new DOMException("Request cancelled", "AbortError");
      }

      return operation();
    }

    const manager = resolveLockManager();

    if (manager) {
      const options: LockOptions = signal
        ? {
            mode: "exclusive",
            signal,
          }
        : {
            mode: "exclusive",
          };

      return await manager.request(AUTH_MUTATION_LOCK_NAME, options, execute);
    }

    const request = queue.then(execute);

    queue = request.then(
      () => undefined,
      () => undefined,
    );

    return request;
  }

  return {
    run,
  };
}

const authMutationLock = createAuthMutationLock();

export const withAuthMutationLock = authMutationLock.run;

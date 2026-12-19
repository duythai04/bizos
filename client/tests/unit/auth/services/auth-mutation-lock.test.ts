import { describe, expect, it, vi } from "vitest";

import { createAuthMutationLock } from "../../../../src/features/core/auth/services/auth-mutation-lock";

describe("Authentication Mutation Lock", () => {
  it("should return operation result", async () => {
    const lock = createAuthMutationLock(() => undefined);

    const result = await lock.run(async () => "success");

    expect(result).toBe("success");
  });

  it("should serialize concurrent operations", async () => {
    const lock = createAuthMutationLock(() => undefined);

    const executionOrder: string[] = [];

    let releaseFirst!: () => void;

    const first = lock.run(async () => {
      executionOrder.push("first-start");

      await new Promise<void>((resolve) => {
        releaseFirst = resolve;
      });

      executionOrder.push("first-end");
    });

    const second = lock.run(async () => {
      executionOrder.push("second-start");

      executionOrder.push("second-end");
    });

    await Promise.resolve();

    expect(executionOrder).toEqual(["first-start"]);

    releaseFirst();

    await Promise.all([first, second]);

    expect(executionOrder).toEqual([
      "first-start",
      "first-end",
      "second-start",
      "second-end",
    ]);
  });

  it("should release queue after failed operation", async () => {
    const lock = createAuthMutationLock(() => undefined);

    const first = lock.run(async () => {
      throw new Error("Request failed");
    });

    const second = lock.run(async () => "second-success");

    await expect(first).rejects.toThrow("Request failed");

    await expect(second).resolves.toBe("second-success");
  });

  it("should reject already aborted request", async () => {
    const lock = createAuthMutationLock(() => undefined);

    const controller = new AbortController();

    const operation = vi.fn(async () => "success");

    controller.abort();

    await expect(lock.run(operation, controller.signal)).rejects.toMatchObject({
      name: "AbortError",
    });

    expect(operation).not.toHaveBeenCalled();
  });

  it("should skip cancelled operation waiting in queue", async () => {
    const lock = createAuthMutationLock(() => undefined);

    const controller = new AbortController();

    let releaseFirst!: () => void;

    const first = lock.run(
      () =>
        new Promise<void>((resolve) => {
          releaseFirst = resolve;
        }),
    );

    const secondOperation = vi.fn(async () => "second");

    const second = lock.run(
      secondOperation,

      controller.signal,
    );

    const rejected = expect(second).rejects.toMatchObject({
      name: "AbortError",
    });

    await Promise.resolve();

    controller.abort();

    releaseFirst();

    await first;

    await rejected;

    expect(secondOperation).not.toHaveBeenCalled();
  });

  it("should request exclusive browser lock", async () => {
    const controller = new AbortController();

    const request = vi.fn(
      async (
        _name: string,
        _options: LockOptions,
        callback: () => Promise<string>,
      ) => callback(),
    );

    const manager = {
      request,
    } as unknown as LockManager;

    const lock = createAuthMutationLock(() => manager);

    expect(await lock.run(async () => "success", controller.signal)).toBe(
      "success",
    );

    expect(request).toHaveBeenCalledWith(
      "bizos:auth:mutation:v1",

      {
        mode: "exclusive",
        signal: controller.signal,
      },

      expect.any(Function),
    );
  });

  it("should not replay operation if browser lock fails", async () => {
    const request = vi.fn(async () => {
      throw new Error("Lock request failed");
    });

    const manager = {
      request,
    } as unknown as LockManager;

    const lock = createAuthMutationLock(() => manager);

    const operation = vi.fn(async () => "success");

    await expect(lock.run(operation)).rejects.toThrow("Lock request failed");

    expect(operation).not.toHaveBeenCalled();
  });
});

import { describe, expect, it, vi } from "vitest";

import { createCsrfTokenManager } from "../../../../src/lib/http/csrf/csrf-manager";

function createToken(token = "test-csrf-token") {
  return {
    headerName: "X-XSRF-TOKEN",
    token,
  };
}

function deferred<T>() {
  let resolve!: (value: T) => void;

  let reject!: (reason: unknown) => void;

  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });

  return {
    promise,
    resolve,
    reject,
  };
}

describe("csrf token manager", () => {
  it("should start without cached token", () => {
    const manager = createCsrfTokenManager(async () => createToken());

    expect(manager.hasToken()).toBe(false);
  });

  it("should fetch token on first request", async () => {
    const fetcher = vi.fn(async () => createToken());

    const manager = createCsrfTokenManager(fetcher);

    const token = await manager.getToken();

    expect(token.token).toBe("test-csrf-token");
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(manager.hasToken()).toBe(true);
  });

  it("should reuse cached token", async () => {
    const fetcher = vi.fn(async () => createToken());

    const manager = createCsrfTokenManager(fetcher);

    const first = await manager.getToken();

    const second = await manager.getToken();

    expect(first).toBe(second);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it("should deduplicate concurrent requests", async () => {
    const fetcher = vi.fn(async () => createToken());

    const manager = createCsrfTokenManager(fetcher);

    const results = await Promise.all([
      manager.getToken(),
      manager.getToken(),
      manager.getToken(),
      manager.getToken(),
      manager.getToken(),
    ]);

    expect(fetcher).toHaveBeenCalledTimes(1);

    expect(results.every((result) => result.token === "test-csrf-token")).toBe(
      true,
    );
  });

  it("should invalidate cached token", async () => {
    const manager = createCsrfTokenManager(async () => createToken());

    await manager.getToken();

    manager.invalidate();

    expect(manager.hasToken()).toBe(false);
  });

  it("should fetch token after invalidation", async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(createToken("first-token"))
      .mockResolvedValueOnce(createToken("second-token"));

    const manager = createCsrfTokenManager(fetcher);

    await manager.getToken();

    manager.invalidate();

    const token = await manager.getToken();

    expect(token.token).toBe("second-token");
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it("should refresh cached token", async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(createToken("first-token"))
      .mockResolvedValueOnce(createToken("second-token"));

    const manager = createCsrfTokenManager(fetcher);

    await manager.getToken();

    const token = await manager.refreshToken();

    expect(token.token).toBe("second-token");
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it("should deduplicate concurrent refreshes", async () => {
    const fetcher = vi.fn(async () => createToken());

    const manager = createCsrfTokenManager(fetcher);

    await manager.getToken();

    await Promise.all([
      manager.refreshToken(),
      manager.refreshToken(),
      manager.refreshToken(),
    ]);

    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it("should reject invalid csrf response", async () => {
    const manager = createCsrfTokenManager(async () => ({
      token: "invalid-response",
    }));

    await expect(manager.getToken()).rejects.toMatchObject({
      code: "INVALID_CSRF_RESPONSE",
    });

    expect(manager.hasToken()).toBe(false);
  });

  it("should allow retry after fetch failure", async () => {
    const fetcher = vi
      .fn()
      .mockRejectedValueOnce(new Error("Network error"))
      .mockResolvedValueOnce(createToken());

    const manager = createCsrfTokenManager(fetcher);

    await expect(manager.getToken()).rejects.toThrow("Network error");

    const token = await manager.getToken();

    expect(token.token).toBe("test-csrf-token");
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it("should not cache stale in-flight response", async () => {
    const first = deferred<unknown>();

    const second = deferred<unknown>();

    const fetcher = vi
      .fn()
      .mockReturnValueOnce(first.promise)
      .mockReturnValueOnce(second.promise);

    const manager = createCsrfTokenManager(fetcher);

    const firstRequest = manager.getToken();

    await Promise.resolve();

    manager.invalidate();

    const secondRequest = manager.getToken();

    await Promise.resolve();

    second.resolve(createToken("new-token"));

    await secondRequest;

    first.resolve(createToken("old-token"));

    const result = await firstRequest;

    expect(result.token).toBe("new-token");

    expect((await manager.getToken()).token).toBe("new-token");
  });

  it("should isolate manager instances", async () => {
    const first = createCsrfTokenManager(async () =>
      createToken("first-token"),
    );

    const second = createCsrfTokenManager(async () =>
      createToken("second-token"),
    );

    expect((await first.getToken()).token).toBe("first-token");

    expect((await second.getToken()).token).toBe("second-token");

    first.invalidate();

    expect(first.hasToken()).toBe(false);
    expect(second.hasToken()).toBe(true);
  });
});

import { AsyncLocalStorage } from "node:async_hooks";

type RequestContext = {
  env?: Record<string, unknown>;
  request?: Request;
};

const storage = new AsyncLocalStorage<RequestContext>();

/**
 * Runs a function within the scope of a request context containing the Cloudflare Worker env
 */
export function runWithRequestContext<T>(context: RequestContext, fn: () => T): T {
  return storage.run(context, fn);
}

/**
 * Securely retrieves an environment variable at request time.
 * Checks Cloudflare Worker request-bound env first, then falls back to process.env.
 * This is server-only and must never be imported in client code.
 */
export function getServerEnvVar(key: string): string | undefined {
  const store = storage.getStore();
  if (store?.env && typeof store.env === "object" && key in store.env) {
    const val = store.env[key];
    if (typeof val === "string" && val.length > 0) {
      return val;
    }
  }

  // Fallback to standard process.env (local dev / SSR)
  if (typeof process !== "undefined" && process.env && process.env[key]) {
    const val = process.env[key];
    if (typeof val === "string" && val.length > 0) {
      return val;
    }
  }

  return undefined;
}

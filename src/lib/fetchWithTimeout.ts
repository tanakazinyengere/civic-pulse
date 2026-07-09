/**
 * Default timeout (ms) used across the app for network calls that should
 * never be allowed to hang indefinitely on a flaky mobile connection.
 */
export const DEFAULT_TIMEOUT_MS = 10000;

/**
 * Wraps the native `fetch` with an AbortController-based timeout so a hung
 * request fails fast with a normal fetch-style error instead of hanging
 * forever.
 */
export async function fetchWithTimeout(
  input: RequestInfo | URL,
  init: RequestInit = {},
  timeoutMs: number = DEFAULT_TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Races an arbitrary promise (e.g. a Supabase auth or query call, which
 * doesn't accept a fetch `signal` directly) against a timeout, so a hung
 * request surfaces as a friendly, catchable error instead of leaving the UI
 * stuck in a loading state forever.
 */
export function withTimeout<T>(
  promise: PromiseLike<T>,
  timeoutMs: number = DEFAULT_TIMEOUT_MS,
  message: string = 'Request timed out. Please check your connection and try again.'
): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(message)), timeoutMs);
  });

  return Promise.race([Promise.resolve(promise), timeout]).finally(() => {
    clearTimeout(timer);
  }) as Promise<T>;
}

/**
 * Race a promise against an explicit timeout so no request can hang
 * the UI forever. Rejects with a TimeoutError after `ms` milliseconds.
 * Safe to call from client components (not a Server Action).
 */
export async function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("Request timed out")), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

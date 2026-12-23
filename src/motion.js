export const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Waits, or rejects as soon as the signal aborts. */
export function wait(ms, signal) {
  return new Promise((resolve, reject) => {
    signal?.throwIfAborted();
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => (clearTimeout(timer), reject(signal.reason)), { once: true });
  });
}

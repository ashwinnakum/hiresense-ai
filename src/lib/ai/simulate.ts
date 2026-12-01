/**
 * Runs a synchronous "AI" function after a short delay so the UI can show a
 * thinking state. The logic itself is instant and rule-based.
 */
export function withThinking<T>(fn: () => T, ms = 1000): Promise<T> {
  return new Promise((resolve) => {
    window.setTimeout(() => resolve(fn()), ms)
  })
}

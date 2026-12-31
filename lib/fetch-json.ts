type FetchOptions = {
  timeoutMs?: number
  retries?: number
}

export class HttpError extends Error {
  constructor(public readonly status: number) {
    super(`HTTP ${status}`)
  }
}

const retryableStatus = (status: number) =>
  status === 408 || status === 429 || status >= 500

/** Fetch public upstream read-only data; retry transient failures, not bad JSON. */
export async function fetchText(
  url: string,
  { timeoutMs = 60_000, retries = 2 }: FetchOptions = {}
): Promise<string> {
  for (let attempt = 0; ; attempt++) {
    try {
      const response = await fetch(url, {
        signal: AbortSignal.timeout(timeoutMs),
        // Pages Router does not rely on App Router's persistent fetch cache.
        cache: 'no-store',
      })
      if (!response.ok) {
        void response.body?.cancel().catch(() => undefined)
        throw new HttpError(response.status)
      }
      return await response.text()
    } catch (error) {
      if (
        attempt >= retries ||
        (error instanceof HttpError && !retryableStatus(error.status))
      )
        throw error
      await new Promise((resolve) => setTimeout(resolve, 250 * 2 ** attempt))
    }
  }
}

export async function fetchJson<T>(
  url: string,
  options?: FetchOptions
): Promise<T> {
  return JSON.parse(await fetchText(url, options)) as T
}

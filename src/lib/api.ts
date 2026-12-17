export type ApiResult<T> =
  | { ok: true; data: T; status?: number }
  | { ok: false; error: string; status?: number; isTimeout?: boolean }

export type ApiRequestOptions = RequestInit & {
  timeoutMs?: number
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<ApiResult<T>> {
  const { timeoutMs, signal: externalSignal, ...fetchOptions } = options
  const controller = new AbortController()
  let didTimeout = false
  let timeoutId: ReturnType<typeof setTimeout> | undefined

  const onExternalAbort = () => controller.abort()
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort()
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true })
    }
  }

  if (typeof timeoutMs === 'number' && timeoutMs > 0) {
    timeoutId = setTimeout(() => {
      didTimeout = true
      controller.abort()
    }, timeoutMs)
  }

  try {
    const response = await fetch(path, {
      ...fetchOptions,
      credentials: 'same-origin',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(fetchOptions.headers || {}),
      },
    })

    const isJson = response.headers
      .get('content-type')
      ?.includes('application/json')
    const body = isJson ? await response.json() : null

    if (!response.ok) {
      return {
        ok: false,
        status: response.status,
        error:
          (body && typeof body.error === 'string' && body.error) ||
          `Request failed (${response.status})`,
      }
    }

    return { ok: true, data: body as T, status: response.status }
  } catch (err) {
    if (didTimeout) {
      return {
        ok: false,
        isTimeout: true,
        error: 'Request timed out. Please check your connection and try again.',
      }
    }
    if (err instanceof DOMException && err.name === 'AbortError') {
      return {
        ok: false,
        error: 'Request was cancelled.',
      }
    }
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Network error',
    }
  } finally {
    if (timeoutId !== undefined) clearTimeout(timeoutId)
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort)
    }
  }
}

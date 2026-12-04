export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string }

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<ApiResult<T>> {
  try {
    const response = await fetch(path, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    })

    const isJson = response.headers
      .get('content-type')
      ?.includes('application/json')
    const body = isJson ? await response.json() : null

    if (!response.ok) {
      return {
        ok: false,
        error:
          (body && typeof body.error === 'string' && body.error) ||
          `Request failed (${response.status})`,
      }
    }

    return { ok: true, data: body as T }
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Network error',
    }
  }
}

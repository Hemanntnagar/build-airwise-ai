import { UPSTREAM_FETCH_TIMEOUT_MS } from '@/lib/data/constants'

export async function fetchJson<T>(
  url: string,
  revalidateSeconds = 900,
): Promise<{ ok: true; data: T } | { ok: false; status: number }> {
  try {
    const response = await fetch(url, {
      next: { revalidate: revalidateSeconds },
      signal: AbortSignal.timeout(UPSTREAM_FETCH_TIMEOUT_MS),
    })
    if (!response.ok) return { ok: false, status: response.status }
    const data = (await response.json()) as T
    return { ok: true, data }
  } catch {
    return { ok: false, status: 0 }
  }
}

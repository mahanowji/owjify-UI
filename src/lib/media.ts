const backendUrl = (import.meta.env.VITE_BACKEND_URL || '').replace(/\/+$/, '')

/** Converts API-relative media paths into URLs served by the ASP.NET Core backend. */
export function resolveMediaUrl(url?: string | null): string | undefined {
  if (!url) return undefined

  const value = url.trim()
  if (!value) return undefined

  if (/^(https?:|data:|blob:)/i.test(value)) return value
  if (!backendUrl) return value

  return `${backendUrl}/${value.replace(/^\/+/, '')}`
}

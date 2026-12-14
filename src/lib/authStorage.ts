const REMEMBER_KEY = 'owjify_remember_me'
const AUTH_KEYS = ['accessToken', 'refreshToken', 'user_role', 'user'] as const

export function getStoredAuthValue(key: string): string | null {
  try { return localStorage.getItem(key) ?? sessionStorage.getItem(key) }
  catch { return null }
}

export function getAuthStorage(): Storage {
  try { return localStorage.getItem(REMEMBER_KEY) === 'true' ? localStorage : sessionStorage }
  catch { return sessionStorage }
}

export function saveAuthSession(accessToken: string, refreshToken: string, rememberMe: boolean, role?: string) {
  const target = rememberMe ? localStorage : sessionStorage
  const other = rememberMe ? sessionStorage : localStorage
  AUTH_KEYS.forEach(key => other.removeItem(key))
  target.setItem('accessToken', accessToken)
  target.setItem('refreshToken', refreshToken)
  if (role) target.setItem('user_role', role)
  localStorage.setItem(REMEMBER_KEY, String(rememberMe))
}

export function saveAuthUser(user: unknown) {
  getAuthStorage().setItem('user', JSON.stringify(user))
}

export function saveRefreshedTokens(accessToken: string, refreshToken: string) {
  const storage = getAuthStorage()
  storage.setItem('accessToken', accessToken)
  storage.setItem('refreshToken', refreshToken)
}

export function clearAuthSession() {
  AUTH_KEYS.forEach(key => { localStorage.removeItem(key); sessionStorage.removeItem(key) })
  localStorage.removeItem(REMEMBER_KEY)
}

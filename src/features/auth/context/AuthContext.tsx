import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { authApi } from '../api/authApi'
import type { AuthResponse, LoginRequest, UserProfileDto } from '../types/auth.types'
import { clearAuthSession, getAuthStorage, getStoredAuthValue, saveAuthSession, saveAuthUser } from '../../../lib/authStorage'

interface AuthContextType {
  user: UserProfileDto | null
  token: string | null
  role: string | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (credentials: LoginRequest) => Promise<AuthResponse>
  logout: () => Promise<void>
  refreshUserProfile: () => Promise<void>
  updateCachedUser: (updates: Partial<UserProfileDto>) => void
  setAuthSession: (authData: AuthResponse, rememberMe?: boolean) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfileDto | null>(() => {
    const cached = getStoredAuthValue('user')
    return cached ? JSON.parse(cached) : null
  })
  const [token, setToken] = useState<string | null>(() => getStoredAuthValue('accessToken'))
  const [role, setRole] = useState<string | null>(() => getStoredAuthValue('user_role'))
  const [isLoading, setIsLoading] = useState(true)

  const setAuthSession = (authData: AuthResponse, rememberMe = getAuthStorage() === localStorage) => {
    saveAuthSession(authData.accessToken, authData.refreshToken, rememberMe, authData.role)
    setToken(authData.accessToken)
    setRole(authData.role)
  }

  const updateCachedUser = (updates: Partial<UserProfileDto>) => {
    setUser(current => {
      if (!current) return current
      const updated = { ...current, ...updates }
      saveAuthUser(updated)
      return updated
    })
  }

  const refreshUserProfile = async () => {
    try {
      const response = await authApi.getCurrentUser()
      const profile = response.data?.data || (response.data as unknown as UserProfileDto)
      if (profile) {
        setUser(profile)
        saveAuthUser(profile)
        if (profile.accountType) {
          setRole(profile.accountType)
          getStoredAuthValue('accessToken') && sessionStorage.getItem('accessToken') ? sessionStorage.setItem('user_role', profile.accountType) : localStorage.setItem('user_role', profile.accountType)
        }
      }
    } catch {
      // If fetching me fails and there's no valid session, clear
      setUser(null)
      localStorage.removeItem('user')
      sessionStorage.removeItem('user')
    }
  }

  useEffect(() => {
    const initAuth = async () => {
      const storedToken = getStoredAuthValue('accessToken')
      if (storedToken) {
        await refreshUserProfile()
      }
      setIsLoading(false)
    }

    initAuth()
  }, [])

  const login = async (credentials: LoginRequest): Promise<AuthResponse> => {
    const response = await authApi.login(credentials)
    const authData = response.data?.data || (response.data as unknown as AuthResponse)

    setAuthSession(authData, credentials.rememberMe === true)
    await refreshUserProfile()

    return authData
  }

  const logout = async () => {
    const currentRefreshToken = getStoredAuthValue('refreshToken')
    if (currentRefreshToken) {
      try {
        await authApi.revokeToken(currentRefreshToken)
      } catch {
        // ignore network error on logout
      }
    }

    clearAuthSession()
    setToken(null)
    setRole(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        role,
        isAuthenticated: !!token,
        isLoading,
        login,
        logout,
        refreshUserProfile,
        updateCachedUser,
        setAuthSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

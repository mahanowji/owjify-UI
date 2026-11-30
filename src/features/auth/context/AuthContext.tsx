import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { authApi } from '../api/authApi'
import type { AuthResponse, LoginRequest, UserProfileDto } from '../types/auth.types'

interface AuthContextType {
  user: UserProfileDto | null
  token: string | null
  role: string | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (credentials: LoginRequest) => Promise<AuthResponse>
  logout: () => Promise<void>
  refreshUserProfile: () => Promise<void>
  updateUser: (updatedFields: Partial<UserProfileDto>) => void
  setAuthSession: (authData: AuthResponse, rememberMe?: boolean) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfileDto | null>(() => {
    const cached = localStorage.getItem('user') || sessionStorage.getItem('user')
    return cached ? JSON.parse(cached) : null
  })
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('accessToken') || sessionStorage.getItem('accessToken'))
  const [role, setRole] = useState<string | null>(() => localStorage.getItem('user_role') || sessionStorage.getItem('user_role'))
  const [isLoading, setIsLoading] = useState(true)

  const setAuthSession = (authData: AuthResponse, rememberMe = true) => {
    const primaryStorage = rememberMe ? localStorage : sessionStorage
    const secondaryStorage = rememberMe ? sessionStorage : localStorage

    primaryStorage.setItem('accessToken', authData.accessToken)
    primaryStorage.setItem('refreshToken', authData.refreshToken)
    primaryStorage.setItem('user_role', authData.role)

    secondaryStorage.removeItem('accessToken')
    secondaryStorage.removeItem('refreshToken')
    secondaryStorage.removeItem('user_role')

    setToken(authData.accessToken)
    setRole(authData.role)
  }

  const refreshUserProfile = async () => {
    try {
      const response = await authApi.getCurrentUser()
      const profile = response.data?.data || (response.data as unknown as UserProfileDto)
      if (profile) {
        setUser(profile)
        const storage = localStorage.getItem('accessToken') ? localStorage : sessionStorage
        storage.setItem('user', JSON.stringify(profile))
        if (profile.accountType) {
          setRole(profile.accountType)
          storage.setItem('user_role', profile.accountType)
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
      const storedToken = localStorage.getItem('accessToken') || sessionStorage.getItem('accessToken')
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

    setAuthSession(authData, credentials.rememberMe ?? true)
    await refreshUserProfile()

    return authData
  }

  const updateUser = (updatedFields: Partial<UserProfileDto>) => {
    setUser(prev => {
      if (!prev) return null
      const updated = { ...prev, ...updatedFields }
      const storage = localStorage.getItem('accessToken') ? localStorage : sessionStorage
      storage.setItem('user', JSON.stringify(updated))
      if (updated.fullName) {
        // Also update stored user display name if relevant
      }
      return updated
    })
  }

  const logout = async () => {
    const currentRefreshToken = localStorage.getItem('refreshToken') || sessionStorage.getItem('refreshToken')
    if (currentRefreshToken) {
      try {
        await authApi.revokeToken(currentRefreshToken)
      } catch {
        // ignore network error on logout
      }
    }

    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    localStorage.removeItem('user_role')
    localStorage.removeItem('user')
    sessionStorage.removeItem('accessToken')
    sessionStorage.removeItem('refreshToken')
    sessionStorage.removeItem('user_role')
    sessionStorage.removeItem('user')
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
        updateUser,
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

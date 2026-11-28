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
  setAuthSession: (authData: AuthResponse) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfileDto | null>(() => {
    const cached = localStorage.getItem('user')
    return cached ? JSON.parse(cached) : null
  })
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('accessToken'))
  const [role, setRole] = useState<string | null>(() => localStorage.getItem('user_role'))
  const [isLoading, setIsLoading] = useState(true)

  const setAuthSession = (authData: AuthResponse) => {
    localStorage.setItem('accessToken', authData.accessToken)
    localStorage.setItem('refreshToken', authData.refreshToken)
    localStorage.setItem('user_role', authData.role)
    setToken(authData.accessToken)
    setRole(authData.role)
  }

  const refreshUserProfile = async () => {
    try {
      const response = await authApi.getCurrentUser()
      const profile = response.data?.data || (response.data as unknown as UserProfileDto)
      if (profile) {
        setUser(profile)
        localStorage.setItem('user', JSON.stringify(profile))
        if (profile.accountType) {
          setRole(profile.accountType)
          localStorage.setItem('user_role', profile.accountType)
        }
      }
    } catch {
      // If fetching me fails and there's no valid session, clear
      setUser(null)
      localStorage.removeItem('user')
    }
  }

  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('accessToken')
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

    setAuthSession(authData)
    await refreshUserProfile()

    return authData
  }

  const logout = async () => {
    const currentRefreshToken = localStorage.getItem('refreshToken')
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

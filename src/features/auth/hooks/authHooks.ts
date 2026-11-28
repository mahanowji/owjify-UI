import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { authApi } from '../api/authApi'
import { useAuth } from '../context/AuthContext'
import type {
  ChangePasswordRequest,
  ConfirmEmailRequest,
  ConvertToProfessionalRequest,
  ForgotPasswordRequest,
  LoginRequest,
  RegisterRequest,
  ResetPasswordRequest,
} from '../types/auth.types'

export { useAuth } from '../context/AuthContext'

export function useLogin() {
  const { login } = useAuth()
  return useMutation({
    mutationFn: (credentials: LoginRequest) => login(credentials),
  })
}

export function useRegister() {
  return useMutation({
    mutationFn: (request: RegisterRequest) => authApi.register(request),
  })
}

export function useConfirmEmail() {
  return useMutation({
    mutationFn: (request: ConfirmEmailRequest) => authApi.confirmEmail(request),
  })
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: (request: ForgotPasswordRequest) => authApi.forgotPassword(request),
  })
}

export function useResetPassword() {
  return useMutation({
    mutationFn: (request: ResetPasswordRequest) => authApi.resetPassword(request),
  })
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (request: ChangePasswordRequest) => authApi.changePassword(request),
  })
}

export function useConvertToProfessional() {
  const queryClient = useQueryClient()
  const { setAuthSession, refreshUserProfile } = useAuth()

  return useMutation({
    mutationFn: (request: ConvertToProfessionalRequest) => authApi.convertToProfessional(request),
    onSuccess: async (response) => {
      const authData = response.data?.data || (response.data as unknown as import('../types/auth.types').AuthResponse)
      if (authData?.accessToken) {
        setAuthSession(authData)
        await refreshUserProfile()
        queryClient.invalidateQueries({ queryKey: ['currentUser'] })
      }
    },
  })
}

export function useCurrentUser() {
  const { isAuthenticated } = useAuth()
  return useQuery({
    queryKey: ['currentUser'],
    queryFn: async () => {
      const res = await authApi.getCurrentUser()
      return res.data?.data || res.data
    },
    enabled: isAuthenticated,
    staleTime: 5 * 60 * 1000,
  })
}

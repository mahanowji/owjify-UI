import { apiClient } from '../../../lib/axios'
import type { ApiResponse } from '../../../types/common'
import type {
  AuthResponse,
  ChangePasswordRequest,
  ConfirmEmailRequest,
  ConvertToProfessionalRequest,
  ForgotPasswordRequest,
  LoginRequest,
  RefreshTokenRequest,
  RegisterRequest,
  ResetPasswordRequest,
  UserProfileDto,
} from '../types/auth.types'

export const authApi = {
  register: (request: RegisterRequest) =>
    apiClient.post<ApiResponse<string>>('/auth/register', request),

  confirmEmail: (request: ConfirmEmailRequest) =>
    apiClient.post<ApiResponse<string>>('/auth/confirm-email', {
      email: request.email,
      verificationCode: request.verificationCode || request.VerificationCode,
    }),

  login: (request: LoginRequest) =>
    apiClient.post<ApiResponse<AuthResponse>>('/auth/login', request),

  refreshToken: (request: RefreshTokenRequest) =>
    apiClient.post<ApiResponse<AuthResponse>>('/auth/refresh-token', request),

  revokeToken: (token: string) =>
    apiClient.post<ApiResponse<string>>('/auth/revoke-token', token),

  changePassword: (request: ChangePasswordRequest) =>
    apiClient.post<ApiResponse<string>>('/auth/change-password', request),

  forgotPassword: (request: ForgotPasswordRequest) =>
    apiClient.post<ApiResponse<string>>('/auth/forgot-password', request),

  resetPassword: (request: ResetPasswordRequest) =>
    apiClient.post<ApiResponse<string>>('/auth/reset-password', request),

  convertToProfessional: (request: ConvertToProfessionalRequest) =>
    apiClient.post<ApiResponse<AuthResponse>>('/auth/convert-to-professional', request),

  getCurrentUser: () =>
    apiClient.get<ApiResponse<UserProfileDto>>('/auth/me'),
}

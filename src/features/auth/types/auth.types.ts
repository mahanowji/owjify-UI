export type AccountType = 'Customer' | 'Professional' | 'Operator' | 'Admin'

export interface RegisterRequest {
  fullName: string
  email: string
  password: string
  confirmPassword: string
  accountType: AccountType
}

export interface ConfirmEmailRequest {
  email: string
  verificationCode?: string
  VerificationCode?: string
}

export interface LoginRequest {
  email: string
  password: string
  rememberMe?: boolean
}

export interface AuthResponse {
  userId: string
  email: string
  fullName: string
  role: string
  avatarUrl?: string
  accessToken: string
  refreshToken: string
  accessTokenExpiresAt: string
  refreshTokenExpiresAt: string
  professionalProfileId?: string
}

export interface RefreshTokenRequest {
  accessToken: string
  refreshToken: string
}

export interface ChangePasswordRequest {
  currentPassword: string
  newPassword: string
  confirmNewPassword: string
}

export interface ForgotPasswordRequest {
  email: string
}

export interface ResetPasswordRequest {
  email: string
  token: string
  newPassword: string
  confirmNewPassword: string
}

export interface ConvertToProfessionalRequest {
  professionalHeadline: string
  experienceYears: number
  biography?: string
  location?: string
  hourlyRate?: number
  professionalDescription?: string
  skillIds?: string[]
}

export interface UserProfileDto {
  userId: string
  fullName: string
  email: string
  phoneNumber?: string
  avatarUrl?: string
  bio?: string
  location?: string
  accountType: AccountType
  isActive: boolean
  isEmailVerified: boolean
  createdAt: string
  updatedAt?: string
  professionalProfile?: {
    id: string
    userId: string
    fullName: string
    email: string
    professionalHeadline?: string
    experienceYears: number
    biography?: string
    location?: string
    hourlyRate?: number
    verificationStatus: 'Unverified' | 'Pending' | 'Verified' | 'Rejected'
    averageRating: number
    totalReviews: number
    completedJobs: number
    skills?: Array<{
      skillId: string
      skillName: string
      yearsOfExperience: number
    }>
  }
}

export interface ApiMessageResponse {
  message?: string
}

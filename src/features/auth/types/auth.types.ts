export type AccountType = 'Customer' | 'Professional'

export interface RegisterRequest {
  fullName: string
  email: string
  password: string
  confirmPassword: string
  accountType: AccountType
}

// Adjust these two property names only if the backend ConfirmEmail DTO differs.
export interface ConfirmEmailRequest {
  email: string
  VerificationCode: string
}

export interface ApiMessageResponse {
  message?: string
}

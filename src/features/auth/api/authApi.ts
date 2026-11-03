import { apiClient } from '../../../lib/axios'
import type {
  ApiMessageResponse,
  ConfirmEmailRequest,
  RegisterRequest,
} from '../types/auth.types'

// These are the only two API requests used by this frontend.
export const authApi = {
  register: (request: RegisterRequest) =>
    apiClient.post<ApiMessageResponse>('/v1/Auth/register', request),

  confirmEmail: (request: ConfirmEmailRequest) =>
    apiClient.post<ApiMessageResponse>('/v1/Auth/confirm-email', request),
}

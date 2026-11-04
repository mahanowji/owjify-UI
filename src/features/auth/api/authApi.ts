import { apiClient } from '../../../lib/axios'
import type {
  ApiMessageResponse,
  ConfirmEmailRequest,
  RegisterRequest,
} from '../types/auth.types'

// These are the only two API requests used by this frontend.
export const authApi = {
  register: (request: RegisterRequest) =>
    apiClient.post<ApiMessageResponse>('/account/create', request),

  confirmEmail: (request: ConfirmEmailRequest) =>
    apiClient.post<ApiMessageResponse>('/account/confirm-email', request),
}

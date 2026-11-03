import { useMutation } from '@tanstack/react-query'
import { authApi } from '../api/authApi'
import type { ConfirmEmailRequest } from '../types/auth.types'

export function useConfirmEmail() {
  return useMutation({
    mutationFn: (request: ConfirmEmailRequest) => authApi.confirmEmail(request),
  })
}

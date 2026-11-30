import { apiClient } from '../../../lib/axios'
import type { ApiResponse, PagedResult } from '../../../types/common'
import type {
  SupportTicketDto,
  SupportTicketMessageDto,
  TicketFilterParams,
  CreateCustomerTicketRequest,
  UserProfileDto,
  UpdateProfileRequest,
} from '../types/customer.types'

export const customerApi = {
  // Support Tickets
  getMyTickets: (params?: TicketFilterParams) =>
    apiClient.get<ApiResponse<PagedResult<SupportTicketDto>>>('/support/tickets/my', { params }),

  getTicketById: (ticketId: string) =>
    apiClient.get<ApiResponse<SupportTicketDto>>(`/support/tickets/${ticketId}`),

  createTicket: (request: CreateCustomerTicketRequest) =>
    apiClient.post<ApiResponse<SupportTicketDto>>('/support/tickets', request),

  addTicketMessage: (ticketId: string, content: string) =>
    apiClient.post<ApiResponse<SupportTicketMessageDto>>(`/support/tickets/${ticketId}/messages`, { content }),

  deleteTicketMessage: (ticketId: string, messageId: string) =>
    apiClient.delete<ApiResponse<boolean>>(`/support/tickets/${ticketId}/messages/${messageId}`),

  // Profile & Settings
  getMyProfile: () =>
    apiClient.get<ApiResponse<UserProfileDto>>('/auth/me'),

  updateProfile: (request: UpdateProfileRequest) =>
    apiClient.put<ApiResponse<UserProfileDto>>('/users/profile', request),

  updateAvatar: (avatarUrl: string) =>
    apiClient.put<ApiResponse<string>>('/users/avatar', { avatarUrl }),

  uploadFile: (file: File, folder = 'general') => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('folder', folder)
    return apiClient.post<{ data: { fileUrl: string; url?: string } }>('/files/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
}

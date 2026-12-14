import { apiClient } from '../../../lib/axios'
import type { ApiResponse, PagedResult } from '../../../types/common'
import type {
  SupportTicketDto,
  SupportTicketMessageDto,
  TicketFilterParams,
  CreateCustomerTicketRequest,
  UserProfileDto,
  UpdateProfileRequest,
  ConversationDto,
  MessageDto,
  SendMessageRequest,
  CreateConversationRequest,
  ServiceRequestDto,
  CreateServiceRequestRequest,
  FavoriteAdvertisementDto,
  ReportDto,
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

  // Conversations & Direct Messaging with Specialists
  getMyConversations: () =>
    apiClient.get<ApiResponse<ConversationDto[]>>('/conversations'),

  getConversationById: (id: string) =>
    apiClient.get<ApiResponse<ConversationDto>>(`/conversations/${id}`),

  createOrGetConversation: (request: CreateConversationRequest) =>
    apiClient.post<ApiResponse<ConversationDto>>('/conversations', request),

  getConversationMessages: (conversationId: string, params?: { pageNumber?: number; pageSize?: number }) =>
    apiClient.get<ApiResponse<PagedResult<MessageDto>>>(`/conversations/${conversationId}/messages`, { params }),

  markConversationAsRead: (conversationId: string) =>
    apiClient.post<ApiResponse<string>>(`/conversations/${conversationId}/read`),

  deleteConversation: (conversationId: string) =>
    apiClient.delete<ApiResponse<string>>(`/conversations/${conversationId}`),

  sendMessage: (request: SendMessageRequest) =>
    apiClient.post<ApiResponse<MessageDto>>('/messages', request),

  deleteMessage: (messageId: string) =>
    apiClient.delete<ApiResponse<boolean>>(`/messages/${messageId}`),

  getUnreadMessageCount: () =>
    apiClient.get<ApiResponse<{ unreadCount: number }>>('/messages/unread-count'),

  // Service Requests / Bookings
  getCustomerRequests: (params?: { status?: number; pageNumber?: number; pageSize?: number }) =>
    apiClient.get<ApiResponse<PagedResult<ServiceRequestDto>>>('/servicerequests/customer', { params }),

  getServiceRequestById: (id: string) =>
    apiClient.get<ApiResponse<ServiceRequestDto>>(`/servicerequests/${id}`),

  createServiceRequest: (request: CreateServiceRequestRequest) =>
    apiClient.post<ApiResponse<ServiceRequestDto>>('/servicerequests', request),

  cancelServiceRequest: (id: string, reason?: string) =>
    apiClient.patch<ApiResponse<ServiceRequestDto>>(`/servicerequests/${id}/status`, {
      newStatus: 4, // Cancelled
      reason: reason || 'Cancelled by client',
    }),

  deleteServiceRequest: (id: string) =>
    apiClient.delete<ApiResponse<string>>(`/servicerequests/${id}`),

  // Favorites / Bookmarks
  getFavoriteAdvertisements: () =>
    apiClient.get<ApiResponse<FavoriteAdvertisementDto[]>>('/favorites/advertisements'),

  toggleFavoriteAdvertisement: (advertisementId: string) =>
    apiClient.post<ApiResponse<{ isFavorited: boolean }>>(`/favorites/advertisements/${advertisementId}`),

  checkFavoriteAdvertisement: (advertisementId: string) =>
    apiClient.get<ApiResponse<{ isFavorited: boolean }>>(`/favorites/advertisements/${advertisementId}/check`),

  // Reviews & Feedback
  createReview: (request: { serviceRequestId: string; professionalProfileId?: string; rating: number; comment: string; qualityRating?: number; communicationRating?: number; timelinessRating?: number }) =>
    apiClient.post<ApiResponse<any>>('/reviews', request),

  // Reports & Moderation
  createReport: (request: { targetType: number; targetId: string; reason: string; details: string }) =>
    apiClient.post<ApiResponse<any>>('/reports', request),

  getMyReports: (params?: { pageNumber?: number; pageSize?: number }) =>
    apiClient.get<ApiResponse<PagedResult<ReportDto>>>('/reports/my', { params }),

  // Profile & Settings
  getMyProfile: () =>
    apiClient.get<ApiResponse<UserProfileDto>>('/profiles/me'),

  updateProfile: (request: UpdateProfileRequest) =>
    apiClient.put<ApiResponse<UserProfileDto>>('/profiles/me', request),

  updateAvatar: (avatarUrl: string) =>
    apiClient.post<ApiResponse<{ avatarUrl: string }>>('/profiles/avatar', avatarUrl, {
      headers: { 'Content-Type': 'application/json' },
    }),

  uploadFile: (file: File, folder = 'general') => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('folder', folder)
    return apiClient.post<{ data: { fileUrl: string; url?: string } }>('/files/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
}

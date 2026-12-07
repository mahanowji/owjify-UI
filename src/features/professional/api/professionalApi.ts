import { apiClient } from '../../../lib/axios'
import type { ApiResponse, PagedResult } from '../../../types/common'
import type {
  ProfessionalDashboardDto,
  AdvertisementDto,
  CreateAdvertisementRequest,
  UpdateAdvertisementRequest,
  ChangeAdvertisementStatusRequest,
  ServiceRequestDto,
  UpdateServiceRequestStatusRequest,
  SubmitVerificationRequest,
  UpdateProfessionalProfileRequest,
  PortfolioItemDto,
  CreatePortfolioItemRequest,
  CategoryDto,
  UserProfileDto,
} from '../types/professional.types'

export const professionalApi = {
  // Dashboard
  getDashboard: () =>
    apiClient.get<ApiResponse<ProfessionalDashboardDto>>('/dashboard/professional'),

  // Advertisements
  getMyAdvertisements: () =>
    apiClient.get<ApiResponse<AdvertisementDto[]>>('/advertisements/my'),

  createAdvertisement: (request: CreateAdvertisementRequest) =>
    apiClient.post<ApiResponse<AdvertisementDto>>('/advertisements', request),

  updateAdvertisement: (id: string, request: UpdateAdvertisementRequest) =>
    apiClient.put<ApiResponse<AdvertisementDto>>(`/advertisements/${id}`, request),

  deleteAdvertisement: (id: string) =>
    apiClient.delete<ApiResponse<string>>(`/advertisements/${id}`),

  changeAdvertisementStatus: (id: string, request: ChangeAdvertisementStatusRequest) =>
    apiClient.patch<ApiResponse<string>>(`/advertisements/${id}/status`, request),

  // Verification
  submitVerification: (request: SubmitVerificationRequest) =>
    apiClient.post<ApiResponse<any>>('/professionals/verification', request),

  // Requests
  getMyRequests: (params?: { status?: number; pageNumber?: number; pageSize?: number }) =>
    apiClient.get<ApiResponse<PagedResult<ServiceRequestDto>>>('/requests/professional', { params }),

  updateRequestStatus: (id: string, request: UpdateServiceRequestStatusRequest) =>
    apiClient.patch<ApiResponse<ServiceRequestDto>>(`/requests/${id}/status`, request),

  // Profile & Portfolio
  getMyProfile: () =>
    apiClient.get<ApiResponse<UserProfileDto>>('/auth/me'),

  updateProfessionalProfile: (request: UpdateProfessionalProfileRequest) =>
    apiClient.put<ApiResponse<any>>('/professionals/profile', request),

  addPortfolioItem: (request: CreatePortfolioItemRequest) =>
    apiClient.post<ApiResponse<PortfolioItemDto>>('/professionals/portfolio', request),

  deletePortfolioItem: (portfolioId: string) =>
    apiClient.delete<ApiResponse<string>>(`/professionals/portfolio/${portfolioId}`),

  // Categories for ad creation
  getCategories: () =>
    apiClient.get<ApiResponse<CategoryDto[]>>('/categories'),

  // Conversations & Direct Client Inquiries
  getMyConversations: () =>
    apiClient.get<ApiResponse<any[]>>('/conversations'),

  getConversationById: (id: string) =>
    apiClient.get<ApiResponse<any>>(`/conversations/${id}`),

  getConversationMessages: (conversationId: string, params?: { pageNumber?: number; pageSize?: number }) =>
    apiClient.get<ApiResponse<any>>(`/conversations/${conversationId}/messages`, { params }),

  markConversationAsRead: (conversationId: string) =>
    apiClient.post<ApiResponse<string>>(`/conversations/${conversationId}/read`),

  sendMessage: (request: { conversationId: string; content: string; attachments?: any[] }) =>
    apiClient.post<ApiResponse<any>>('/messages', request),

  deleteMessage: (messageId: string) =>
    apiClient.delete<ApiResponse<boolean>>(`/messages/${messageId}`),

  getUnreadMessageCount: () =>
    apiClient.get<ApiResponse<{ unreadCount: number }>>('/messages/unread-count'),

  // File upload
  uploadFile: (file: File, folder = 'advertisements') => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('folder', folder)
    return apiClient.post<{ data: { fileUrl: string; url?: string } }>('/files/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
}

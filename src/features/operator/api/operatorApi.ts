import { apiClient } from '../../../lib/axios'
import type { ApiResponse, PagedResult } from '../../../types/common'
import type {
  OperatorDashboardDto,
  SupportTicketDto,
  SupportTicketMessageDto,
  ReportDto,
  TicketFilterParams,
  ReportFilterParams,
  UpdateTicketStatusRequest,
  AssignTicketRequest,
  UpdateReportStatusRequest,
  UserProfileDto,
  UpdateProfileRequest,
} from '../types/operator.types'

export const operatorApi = {
  // Dashboard metrics
  getDashboard: () =>
    apiClient.get<ApiResponse<OperatorDashboardDto>>('/operator/dashboard'),

  // Tickets Helpdesk
  getTickets: (params?: TicketFilterParams) =>
    apiClient.get<ApiResponse<PagedResult<SupportTicketDto>>>('/operator/tickets', { params }),

  getTicketById: (id: string) =>
    apiClient.get<ApiResponse<SupportTicketDto>>(`/support/tickets/${id}`),

  addTicketMessage: (id: string, request: { content: string; attachmentUrl?: string }) =>
    apiClient.post<ApiResponse<SupportTicketMessageDto>>(`/support/tickets/${id}/messages`, request),

  deleteTicketMessage: (ticketId: string, messageId: string) =>
    apiClient.delete<ApiResponse<string>>(`/support/tickets/${ticketId}/messages/${messageId}`),

  updateTicketStatus: (id: string, request: UpdateTicketStatusRequest) =>
    apiClient.patch<ApiResponse<SupportTicketDto>>(`/support/tickets/${id}/status`, request),

  assignTicket: (id: string, request: AssignTicketRequest) =>
    apiClient.patch<ApiResponse<SupportTicketDto>>(`/support/tickets/${id}/assign`, request),

  unassignTicket: (id: string) =>
    apiClient.patch<ApiResponse<SupportTicketDto>>(`/support/tickets/${id}/unassign`),

  // Reports Moderation
  getReports: (params?: ReportFilterParams) =>
    apiClient.get<ApiResponse<PagedResult<ReportDto>>>('/operator/reports', { params }),

  getReportById: (id: string) =>
    apiClient.get<ApiResponse<ReportDto>>(`/reports/${id}`),

  updateReportStatus: (id: string, request: UpdateReportStatusRequest) =>
    apiClient.patch<ApiResponse<ReportDto>>(`/reports/${id}/status`, request),

  // Operator Profile
  getMyProfile: () =>
    apiClient.get<ApiResponse<UserProfileDto>>('/profiles/me'),

  updateMyProfile: (request: UpdateProfileRequest) =>
    apiClient.put<ApiResponse<UserProfileDto>>('/profiles/me', request),

  updateAvatar: (avatarUrl: string) =>
    apiClient.post<ApiResponse<{ avatarUrl: string }>>('/profiles/avatar', JSON.stringify(avatarUrl), {
      headers: { 'Content-Type': 'application/json' },
    }),

  uploadFile: async (file: File, category: string = 'avatars') => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('category', category)
    return apiClient.post<ApiResponse<{ fileUrl?: string; url?: string }>>('/files/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
}

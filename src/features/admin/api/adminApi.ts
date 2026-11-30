import { apiClient } from '../../../lib/axios'
import type { ApiResponse, PagedResult } from '../../../types/common'
import type {
  AddTicketMessageRequest,
  AdminDashboardDto,
  AdminUserDto,
  AssignTicketRequest,
  AuditLogDto,
  CategoryDto,
  CreateCategoryRequest,
  CreateSkillRequest,
  PlatformSettingDto,
  ProfessionalVerificationDto,
  ReportDto,
  ReportFilterParams,
  ReviewVerificationRequest,
  SkillDto,
  SupportTicketDto,
  TicketFilterParams,
  UpdateCategoryRequest,
  UpdatePlatformSettingRequest,
  UpdateProfileRequest,
  UpdateReportStatusRequest,
  UpdateTicketStatusRequest,
  UpdateUserRoleRequest,
  UpdateUserStatusRequest,
  UserProfileDto,
} from '../types/admin.types'

export const adminApi = {
  // -----------------------------------------------------------
  // Dashboard & Metrics
  // -----------------------------------------------------------
  getDashboard: () =>
    apiClient.get<ApiResponse<AdminDashboardDto>>('/dashboard/admin'),

  // -----------------------------------------------------------
  // Users & Profiles
  // -----------------------------------------------------------
  getUsers: (params?: {
    searchTerm?: string
    role?: string | number
    isActive?: boolean
    pageNumber?: number
    pageSize?: number
  }) =>
    apiClient.get<ApiResponse<PagedResult<AdminUserDto>>>('/admin/users', { params }),

  updateUserRole: (id: string, request: UpdateUserRoleRequest) =>
    apiClient.patch<ApiResponse<string>>(`/admin/users/${id}/role`, request),

  updateUserStatus: (id: string, request: UpdateUserStatusRequest) =>
    apiClient.patch<ApiResponse<string>>(`/admin/users/${id}/status`, request),

  getUserProfile: (userId: string) =>
    apiClient.get<ApiResponse<UserProfileDto>>(`/profiles/${userId}`),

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

  // -----------------------------------------------------------
  // Reports Moderation
  // -----------------------------------------------------------
  getReports: (params?: ReportFilterParams) =>
    apiClient.get<ApiResponse<PagedResult<ReportDto>>>('/reports', { params }),

  getReportById: (id: string) =>
    apiClient.get<ApiResponse<ReportDto>>(`/reports/${id}`),

  updateReportStatus: (id: string, request: UpdateReportStatusRequest) =>
    apiClient.patch<ApiResponse<ReportDto>>(`/reports/${id}/status`, request),

  // -----------------------------------------------------------
  // Support Tickets
  // -----------------------------------------------------------
  getTickets: (params?: TicketFilterParams) =>
    apiClient.get<ApiResponse<PagedResult<SupportTicketDto>>>('/support/tickets', { params }),

  getTicketById: (id: string) =>
    apiClient.get<ApiResponse<SupportTicketDto>>(`/support/tickets/${id}`),

  addTicketMessage: (id: string, request: AddTicketMessageRequest) =>
    apiClient.post<ApiResponse<SupportTicketDto>>(`/support/tickets/${id}/messages`, request),

  deleteTicketMessage: (ticketId: string, messageId: string) =>
    apiClient.delete<ApiResponse<string>>(`/support/tickets/${ticketId}/messages/${messageId}`),

  updateTicketStatus: (id: string, request: UpdateTicketStatusRequest) =>
    apiClient.patch<ApiResponse<SupportTicketDto>>(`/support/tickets/${id}/status`, request),

  assignTicket: (id: string, request: AssignTicketRequest) =>
    apiClient.patch<ApiResponse<SupportTicketDto>>(`/support/tickets/${id}/assign`, request),

  unassignTicket: (id: string) =>
    apiClient.patch<ApiResponse<SupportTicketDto>>(`/support/tickets/${id}/unassign`),

  // -----------------------------------------------------------
  // Verifications
  // -----------------------------------------------------------
  getVerifications: (params?: {
    status?: string | number
    pageNumber?: number
    pageSize?: number
  }) =>
    apiClient.get<ApiResponse<PagedResult<ProfessionalVerificationDto>>>('/admin/verifications', { params }),

  reviewVerification: (id: string, request: ReviewVerificationRequest) =>
    apiClient.patch<ApiResponse<ProfessionalVerificationDto>>(`/admin/verifications/${id}`, request),

  // -----------------------------------------------------------
  // Audit Logs & Settings
  // -----------------------------------------------------------
  getAuditLogs: (params?: {
    userId?: string
    entityName?: string
    pageNumber?: number
    pageSize?: number
  }) =>
    apiClient.get<ApiResponse<PagedResult<AuditLogDto>>>('/admin/audit-logs', { params }),

  getSettings: () =>
    apiClient.get<ApiResponse<PlatformSettingDto[]>>('/admin/settings'),

  updateSetting: (key: string, request: UpdatePlatformSettingRequest) =>
    apiClient.put<ApiResponse<PlatformSettingDto>>(`/admin/settings/${key}`, request),

  // -----------------------------------------------------------
  // Categories & Skills
  // -----------------------------------------------------------
  getCategories: () =>
    apiClient.get<ApiResponse<CategoryDto[]>>('/categories?includeInactive=true'),

  createCategory: (request: CreateCategoryRequest) =>
    apiClient.post<ApiResponse<CategoryDto>>('/categories', request),

  updateCategory: (id: string, request: UpdateCategoryRequest) =>
    apiClient.put<ApiResponse<CategoryDto>>(`/categories/${id}`, request),

  deleteCategory: (id: string) =>
    apiClient.delete<ApiResponse<string>>(`/categories/${id}`),

  getSkills: (categoryId?: string) =>
    apiClient.get<ApiResponse<SkillDto[]>>('/skills', { params: { categoryId } }),

  createSkill: (request: CreateSkillRequest) =>
    apiClient.post<ApiResponse<SkillDto>>('/skills', request),

  deleteSkill: (id: string) =>
    apiClient.delete<ApiResponse<string>>(`/skills/${id}`),
}


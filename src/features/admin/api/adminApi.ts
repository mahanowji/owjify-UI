import { apiClient } from '../../../lib/axios'
import type { ApiResponse, PagedResult } from '../../../types/common'
import type {
  AdminDashboardDto,
  AdminUserDto,
  AuditLogDto,
  CategoryDto,
  CreateCategoryRequest,
  CreateSkillRequest,
  PlatformSettingDto,
  ProfessionalVerificationDto,
  ReviewVerificationRequest,
  SkillDto,
  UpdateCategoryRequest,
  UpdatePlatformSettingRequest,
  UpdateUserRoleRequest,
  UpdateUserStatusRequest,
} from '../types/admin.types'

export const adminApi = {
  getDashboard: () =>
    apiClient.get<ApiResponse<AdminDashboardDto>>('/dashboard/admin'),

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

  getVerifications: (params?: {
    status?: string | number
    pageNumber?: number
    pageSize?: number
  }) =>
    apiClient.get<ApiResponse<PagedResult<ProfessionalVerificationDto>>>('/admin/verifications', { params }),

  reviewVerification: (id: string, request: ReviewVerificationRequest) =>
    apiClient.patch<ApiResponse<ProfessionalVerificationDto>>(`/admin/verifications/${id}`, request),

getAuditLogs: (params?: {
  userEmail?: string
  pageNumber?: number
  pageSize?: number
}) => {
  console.log('AUDIT LOG PARAMS:', params)

  return apiClient.get<ApiResponse<PagedResult<AuditLogDto>>>(
    '/admin/audit-logs',
    {
      params: {
        userEmail: params?.userEmail,
        pageNumber: params?.pageNumber,
        pageSize: params?.pageSize,
      },
    }
  )
},

  getSettings: () =>
    apiClient.get<ApiResponse<PlatformSettingDto[]>>('/admin/settings'),

  updateSetting: (key: string, request: UpdatePlatformSettingRequest) =>
    apiClient.put<ApiResponse<PlatformSettingDto>>(`/admin/settings/${key}`, request),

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

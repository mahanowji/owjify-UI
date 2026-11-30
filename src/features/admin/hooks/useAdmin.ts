import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { adminApi } from '../api/adminApi'
import type {
  CreateCategoryRequest,
  CreateSkillRequest,
  ReviewVerificationRequest,
  UpdateCategoryRequest,
  UpdatePlatformSettingRequest,
  UpdateUserRoleRequest,
  UpdateUserStatusRequest,
} from '../types/admin.types'

export function useAdminDashboard() {
  return useQuery({
    queryKey: ['adminDashboard'],
    queryFn: async () => {
      const res = await adminApi.getDashboard()
      return res.data?.data || res.data
    },
    refetchInterval: 30000,
  })
}

export function useAdminUsers(params?: {
  searchTerm?: string
  role?: string | number
  isActive?: boolean
  pageNumber?: number
  pageSize?: number
}) {
  return useQuery({
    queryKey: ['adminUsers', params],
    queryFn: async () => {
      const res = await adminApi.getUsers(params)
      return res.data?.data || res.data
    },
  })
}

export function useUpdateUserRole() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, request }: { id: string; request: UpdateUserRoleRequest }) =>
      adminApi.updateUserRole(id, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminUsers'] })
      queryClient.invalidateQueries({ queryKey: ['adminDashboard'] })
    },
  })
}

export function useUpdateUserStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, request }: { id: string; request: UpdateUserStatusRequest }) =>
      adminApi.updateUserStatus(id, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminUsers'] })
      queryClient.invalidateQueries({ queryKey: ['adminDashboard'] })
    },
  })
}

export function useAdminVerifications(params?: {
  status?: string | number
  pageNumber?: number
  pageSize?: number
}) {
  return useQuery({
    queryKey: ['adminVerifications', params],
    queryFn: async () => {
      const res = await adminApi.getVerifications(params)
      return res.data?.data || res.data
    },
  })
}

export function useReviewVerification() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, request }: { id: string; request: ReviewVerificationRequest }) =>
      adminApi.reviewVerification(id, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminVerifications'] })
      queryClient.invalidateQueries({ queryKey: ['adminDashboard'] })
    },
  })
}

export function useAdminAuditLogs(params?: {
  userId?: string
  entityName?: string
  pageNumber?: number
  pageSize?: number
}) {
  return useQuery({
    queryKey: ['adminAuditLogs', params],
    queryFn: async () => {
      const res = await adminApi.getAuditLogs(params)
      return res.data?.data || res.data
    },
  })
}

export function useAdminSettings() {
  return useQuery({
    queryKey: ['adminSettings'],
    queryFn: async () => {
      const res = await adminApi.getSettings()
      return res.data?.data || res.data
    },
  })
}

export function useUpdateSetting() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ key, request }: { key: string; request: UpdatePlatformSettingRequest }) =>
      adminApi.updateSetting(key, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminSettings'] })
    },
  })
}

export function useAdminCategories() {
  return useQuery({
    queryKey: ['adminCategories'],
    queryFn: async () => {
      const res = await adminApi.getCategories()
      return res.data?.data || res.data
    },
  })
}

export function useCreateCategory() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: CreateCategoryRequest) => adminApi.createCategory(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminCategories'] })
    },
  })
}

export function useUpdateCategory() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, request }: { id: string; request: UpdateCategoryRequest }) =>
      adminApi.updateCategory(id, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminCategories'] })
    },
  })
}

export function useDeleteCategory() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => adminApi.deleteCategory(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminCategories'] })
    },
  })
}

export function useAdminSkills(categoryId?: string) {
  return useQuery({
    queryKey: ['adminSkills', categoryId],
    queryFn: async () => {
      const res = await adminApi.getSkills(categoryId)
      return res.data?.data || res.data
    },
  })
}

export function useCreateSkill() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: CreateSkillRequest) => adminApi.createSkill(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminSkills'] })
      queryClient.invalidateQueries({ queryKey: ['adminCategories'] })
    },
  })
}

export function useDeleteSkill() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => adminApi.deleteSkill(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminSkills'] })
      queryClient.invalidateQueries({ queryKey: ['adminCategories'] })
    },
  })
}

// -------------------------------------------------------------
// Report Moderation Hooks
// -------------------------------------------------------------

export function useAdminReports(params?: import('../types/admin.types').ReportFilterParams) {
  return useQuery({
    queryKey: ['adminReports', params],
    queryFn: async () => {
      const res = await adminApi.getReports(params)
      return res.data?.data || res.data
    },
  })
}

export function useReportDetail(id?: string) {
  return useQuery({
    queryKey: ['adminReportDetail', id],
    queryFn: async () => {
      if (!id) return null
      const res = await adminApi.getReportById(id)
      return res.data?.data || res.data
    },
    enabled: !!id,
  })
}

export function useUpdateReportStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      request,
    }: {
      id: string
      request: import('../types/admin.types').UpdateReportStatusRequest
    }) => adminApi.updateReportStatus(id, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminReports'] })
      queryClient.invalidateQueries({ queryKey: ['adminReportDetail'] })
      queryClient.invalidateQueries({ queryKey: ['adminDashboard'] })
    },
  })
}

// -------------------------------------------------------------
// Support Ticket Hooks
// -------------------------------------------------------------

export function useAdminTickets(params?: import('../types/admin.types').TicketFilterParams) {
  return useQuery({
    queryKey: ['adminTickets', params],
    queryFn: async () => {
      const res = await adminApi.getTickets(params)
      return res.data?.data || res.data
    },
  })
}

export function useTicketDetail(id?: string) {
  return useQuery({
    queryKey: ['adminTicketDetail', id],
    queryFn: async () => {
      if (!id) return null
      const res = await adminApi.getTicketById(id)
      return res.data?.data || res.data
    },
    enabled: !!id,
    refetchInterval: 10000,
  })
}

export function useAddTicketMessage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      request,
    }: {
      id: string
      request: import('../types/admin.types').AddTicketMessageRequest
    }) => adminApi.addTicketMessage(id, request),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['adminTicketDetail', variables.id] })
      queryClient.invalidateQueries({ queryKey: ['adminTickets'] })
    },
  })
}

export function useDeleteTicketMessage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      ticketId,
      messageId,
    }: {
      ticketId: string
      messageId: string
    }) => adminApi.deleteTicketMessage(ticketId, messageId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['adminTicketDetail', variables.ticketId] })
      queryClient.invalidateQueries({ queryKey: ['adminTickets'] })
    },
  })
}

export function useUpdateTicketStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      request,
    }: {
      id: string
      request: import('../types/admin.types').UpdateTicketStatusRequest
    }) => adminApi.updateTicketStatus(id, request),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['adminTicketDetail', variables.id] })
      queryClient.invalidateQueries({ queryKey: ['adminTickets'] })
      queryClient.invalidateQueries({ queryKey: ['adminDashboard'] })
    },
  })
}

export function useAssignTicket() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      request,
    }: {
      id: string
      request: import('../types/admin.types').AssignTicketRequest
    }) => adminApi.assignTicket(id, request),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['adminTicketDetail', variables.id] })
      queryClient.invalidateQueries({ queryKey: ['adminTickets'] })
    },
  })
}

export function useUnassignTicket() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => adminApi.unassignTicket(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['adminTicketDetail', id] })
      queryClient.invalidateQueries({ queryKey: ['adminTickets'] })
    },
  })
}

// -------------------------------------------------------------
// Admin & User Profile Hooks
// -------------------------------------------------------------

export function useAdminProfile() {
  return useQuery({
    queryKey: ['adminProfileMe'],
    queryFn: async () => {
      const res = await adminApi.getMyProfile()
      return res.data?.data || res.data
    },
  })
}

export function useUpdateAdminProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: import('../types/admin.types').UpdateProfileRequest) =>
      adminApi.updateMyProfile(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminProfileMe'] })
    },
  })
}

export function useUpdateAvatar() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (avatarUrl: string) => adminApi.updateAvatar(avatarUrl),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminProfileMe'] })
    },
  })
}

export function useUserDetail(userId?: string) {
  return useQuery({
    queryKey: ['adminUserDetail', userId],
    queryFn: async () => {
      if (!userId) return null
      const res = await adminApi.getUserProfile(userId)
      return res.data?.data || res.data
    },
    enabled: !!userId,
  })
}


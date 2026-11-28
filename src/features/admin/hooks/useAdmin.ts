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
  userEmail?: string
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

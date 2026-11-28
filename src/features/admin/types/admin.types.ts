import type { AccountType } from '../../auth/types/auth.types'

export interface AdminDashboardDto {
  totalUsers: number
  totalCustomers: number
  totalProfessionals: number
  totalOperators: number
  activeUsers: number
  newRegistrationsThisMonth: number
  totalAdvertisements: number
  publishedAdvertisements: number
  totalServiceRequests: number
  completedRequests: number
  pendingReports: number
  pendingVerificationRequests: number
  openSupportTickets: number
}

export interface AdminUserDto {
  id: string
  fullName: string
  email: string
  phoneNumber?: string
  role: AccountType
  isActive: boolean
  emailConfirmed: boolean
  createdAt: string
}

export interface UpdateUserRoleRequest {
  newRole: number | AccountType
}

export interface UpdateUserStatusRequest {
  isActive: boolean
}

export interface ProfessionalVerificationDto {
  id: string
  professionalProfileId: string
  professionalName: string
  documentType: string
  documentUrl: string
  status: 'Pending' | 'Verified' | 'Rejected'
  reviewNotes?: string
  reviewedByUserId?: string
  submittedAt: string
  reviewedAt?: string
}

export interface ReviewVerificationRequest {
  status: 2 | 3 | 'Verified' | 'Rejected'
  reviewNotes?: string
}

export interface AuditLogDto {
  id: string
  userId?: string
  userEmail?: string
  action: string
  entityName: string
  entityId: string
  changes?: string
  ipAddress?: string
  timestamp: string
}

export interface PlatformSettingDto {
  id: string
  key: string
  value: string
  description?: string
  updatedAt: string
}

export interface UpdatePlatformSettingRequest {
  value: string
  description?: string
}

export interface CategoryDto {
  id: string
  name: string
  slug: string
  description?: string
  icon?: string
  imageUrl?: string
  isActive: boolean
  displayOrder: number
  parentCategoryId?: string
  subCategories?: CategoryDto[]
  skills?: SkillDto[]
}

export interface CreateCategoryRequest {
  name: string
  slug?: string
  description?: string
  icon?: string
  imageUrl?: string
  isActive?: boolean
  displayOrder?: number
  parentCategoryId?: string
}

export interface UpdateCategoryRequest {
  name: string
  slug?: string
  description?: string
  icon?: string
  imageUrl?: string
  isActive?: boolean
  displayOrder?: number
  parentCategoryId?: string
}

export interface SkillDto {
  id: string
  name: string
  slug: string
  categoryId: string
  categoryName?: string
  description?: string
  isActive: boolean
}

export interface CreateSkillRequest {
  name: string
  slug?: string
  categoryId: string
  description?: string
  isActive?: boolean
}

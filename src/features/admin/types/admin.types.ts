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

// -------------------------------------------------------------
// Report Moderation DTOs
// -------------------------------------------------------------

export type ReportStatusType = 'Pending' | 'UnderReview' | 'Resolved' | 'Rejected' | number
export type ReportTargetType = 'User' | 'Professional' | 'Advertisement' | 'Message' | 'Review' | number

export interface ReportDto {
  id: string
  reporterId: string
  reporterName: string
  targetType: ReportTargetType
  targetId: string
  reason: string
  details: string
  status: ReportStatusType
  moderatorNotes?: string
  assignedToUserId?: string
  assignedToUserName?: string
  createdAt: string
  resolvedAt?: string
  targetTitle?: string
  targetSnippet?: string
  targetImageUrl?: string
  targetOwnerName?: string
}

export interface UpdateReportStatusRequest {
  status: ReportStatusType
  moderatorNotes?: string
}

export interface ReportFilterParams {
  status?: ReportStatusType
  targetType?: ReportTargetType
  assignedToUserId?: string
  pageNumber?: number
  pageSize?: number
}

// -------------------------------------------------------------
// Support Ticket DTOs
// -------------------------------------------------------------

export type TicketPriorityType = 'Low' | 'Normal' | 'High' | 'Urgent' | number
export type TicketStatusType = 'Open' | 'InProgress' | 'WaitingForUser' | 'Resolved' | 'Closed' | number

export interface SupportTicketDto {
  id: string
  ticketNumber: string
  userId: string
  userName: string
  userEmail: string
  subject: string
  priority: TicketPriorityType
  status: TicketStatusType
  assignedOperatorId?: string
  assignedOperatorName?: string
  createdAt: string
  updatedAt?: string
  messages?: SupportTicketMessageDto[]
}

export interface SupportTicketMessageDto {
  id: string
  ticketId: string
  senderId: string
  senderName: string
  content: string
  isStaffReply: boolean
  attachmentUrl?: string
  createdAt: string
}

export interface AddTicketMessageRequest {
  content: string
  attachmentUrl?: string
}

export interface UpdateTicketStatusRequest {
  status: TicketStatusType
}

export interface AssignTicketRequest {
  operatorId: string
}

export interface TicketFilterParams {
  status?: TicketStatusType
  priority?: TicketPriorityType
  assignedOperatorId?: string
  pageNumber?: number
  pageSize?: number
}

// -------------------------------------------------------------
// Profile Management DTOs
// -------------------------------------------------------------

export interface ProfessionalSkillDetailDto {
  skillId: string
  skillName: string
  categoryName: string
  yearsOfExperience: number
}

export interface ProfessionalProfileDetailDto {
  id: string
  userId: string
  fullName: string
  email: string
  phoneNumber?: string
  avatarUrl?: string
  professionalHeadline?: string
  experienceYears: number
  biography?: string
  location?: string
  hourlyRate?: number
  verificationStatus: 'Unverified' | 'Pending' | 'Verified' | 'Rejected' | number
  averageRating: number
  totalReviews: number
  completedJobs: number
  professionalDescription?: string
  createdAt: string
  skills?: ProfessionalSkillDetailDto[]
}

export interface UserProfileDto {
  userId: string
  fullName: string
  email: string
  phoneNumber?: string
  avatarUrl?: string
  bio?: string
  location?: string
  accountType: AccountType
  isActive: boolean
  isEmailVerified: boolean
  createdAt: string
  updatedAt?: string
  professionalProfile?: ProfessionalProfileDetailDto
}

export interface UpdateProfileRequest {
  fullName: string
  phoneNumber?: string
  bio?: string
  location?: string
  avatarUrl?: string
}


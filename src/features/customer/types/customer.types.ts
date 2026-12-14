import type {
  SupportTicketDto,
  SupportTicketMessageDto,
  TicketFilterParams,
  TicketPriorityType,
  TicketStatusType,
  UserProfileDto,
  UpdateProfileRequest,
} from '../../admin/types/admin.types'

import type { AdvertisementDto } from '../../professional/types/professional.types'

export interface CreateCustomerTicketRequest {
  subject: string
  description: string
  priority?: TicketPriorityType
}

// Conversation and Messaging Types
export interface MessageAttachmentDto {
  id: string
  fileName: string
  fileUrl: string
  fileSize: number
  contentType: string
}

export interface MessageDto {
  id: string
  conversationId: string
  senderId: string
  senderName: string
  senderAvatarUrl?: string
  content: string
  isRead: boolean
  createdAt: string
  attachments?: MessageAttachmentDto[]
}

export interface ConversationParticipantDto {
  userId: string
  fullName: string
  avatarUrl?: string
  joinedAt: string
  lastReadAt?: string
}

export interface ConversationDto {
  id: string
  title?: string
  serviceRequestId?: string
  createdAt: string
  updatedAt?: string
  participants: ConversationParticipantDto[]
  lastMessage?: MessageDto
  unreadCount: number
}

export interface SendMessageRequest {
  conversationId: string
  content: string
  attachments?: MessageAttachmentDto[]
}

export interface CreateConversationRequest {
  recipientUserId?: string
  professionalProfileId?: string
  advertisementId?: string
  serviceRequestId?: string
  initialMessage?: string
}

// Service Request Types
export interface ServiceRequestDto {
  id: string
  requestNumber: string
  customerId: string
  customerName: string
  customerEmail?: string
  customerPhoneNumber?: string
  customerAvatarUrl?: string
  professionalProfileId: string
  professionalUserId: string
  professionalName: string
  professionalAvatarUrl?: string
  professionalHeadline?: string
  isProfessionalVerified?: boolean
  advertisementId?: string
  advertisementTitle?: string
  title: string
  description: string
  budget?: number
  preferredDate?: string
  location?: string
  status: 'Pending' | 'Accepted' | 'InProgress' | 'Completed' | 'Cancelled' | 'Rejected' | number
  rejectionReason?: string
  cancellationReason?: string
  createdAt: string
  completedAt?: string
  hasReview: boolean
  conversationId?: string
}

export interface CreateServiceRequestRequest {
  professionalProfileId: string
  advertisementId?: string
  title: string
  description: string
  budget?: number
  preferredDate?: string
  location?: string
}

export interface FavoriteAdvertisementDto {
  id: string
  advertisementId: string
  advertisement: AdvertisementDto
  createdAt: string
}

export type ReportTargetType = 'Advertisement' | 'User' | 'Message' | 'Review' | 'Booking' | 'Other' | string
export type ReportStatusType = 'Pending' | 'UnderReview' | 'Resolved' | 'Rejected' | 'Dismissed' | string | number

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

export type {
  SupportTicketDto,
  SupportTicketMessageDto,
  TicketFilterParams,
  TicketPriorityType,
  TicketStatusType,
  UserProfileDto,
  UpdateProfileRequest,
  AdvertisementDto,
}

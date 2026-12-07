import type {
  UserProfileDto,
  CategoryDto,
  SkillDto,
  ProfessionalSkillDetailDto,
} from '../../admin/types/admin.types'

export type VerificationStatus = 'Unverified' | 'Pending' | 'Approved' | 'Rejected' | number
export type PriceType = 'Fixed' | 'Hourly' | 'StartingAt' | 'Negotiable' | number
export type RequestStatus = 'Pending' | 'Accepted' | 'Completed' | 'Declined' | 'Cancelled' | number
export type AdvertisementStatus = 'Draft' | 'Published' | 'Archived' | 'Suspended' | 'PendingReview' | 'Rejected' | number

export interface PortfolioItemDto {
  id: string
  professionalProfileId?: string
  title: string
  description?: string
  projectUrl?: string
  imageUrl?: string
  completionDate?: string
  createdAt?: string
}

export interface AdvertisementDto {
  id: string
  professionalProfileId: string
  professionalUserId?: string
  professionalName: string
  professionalAvatarUrl?: string
  professionalRating: number
  title: string
  slug: string
  description: string
  categoryId: string
  categoryName: string
  price: number
  priceType: PriceType | number | string
  location?: string
  status: AdvertisementStatus
  rejectionReason?: string
  viewsCount: number
  isFeatured: boolean
  createdAt: string
  primaryImageUrl?: string
  imageUrls: string[]
  skills: string[]
}

export interface AdvertisementImageDto {
  id: string
  imageUrl: string
  isPrimary: boolean
  displayOrder: number
}

export interface AdvertisementSkillDto {
  skillId: string
  skillName: string
}

export interface AdvertisementDetailDto extends AdvertisementDto {
  images?: AdvertisementImageDto[]
  skillDetails?: AdvertisementSkillDto[]
}

export interface CreateAdvertisementRequest {
  title: string
  slug?: string
  description: string
  categoryId: string
  price: number
  priceType?: number
  location?: string
  imageUrls?: string[]
  skillIds?: string[]
}

export interface UpdateAdvertisementRequest {
  title: string
  slug?: string
  description: string
  categoryId: string
  price: number
  priceType: number
  location?: string
  status?: AdvertisementStatus
  imageUrls?: string[]
  skillIds?: string[]
}

export interface ChangeAdvertisementStatusRequest {
  status: AdvertisementStatus
  rejectionReason?: string
}

export interface ServiceRequestDto {
  id: string
  requestNumber: string
  customerId: string
  customerName: string
  customerAvatarUrl?: string
  professionalProfileId: string
  title: string
  description: string
  budget?: number
  status: RequestStatus | number | string
  createdAt: string
}

export interface UpdateServiceRequestStatusRequest {
  newStatus: RequestStatus | number
}

export interface SubmitVerificationRequest {
  documentType: string
  documentUrl: string
}

export interface ProfessionalDashboardDto {
  fullName: string
  professionalHeadline?: string
  avatarUrl?: string
  verificationStatus: VerificationStatus | number | string
  profileCompletionPercentage: number
  totalAdvertisements: number
  publishedAdvertisements: number
  pendingAdvertisements: number
  pendingRequests: number
  acceptedRequests: number
  completedJobs: number
  averageRating: number
  totalReviews: number
  unreadMessagesCount: number
  recentIncomingRequests: ServiceRequestDto[]
}

export interface UpdateProfessionalProfileRequest {
  professionalHeadline?: string
  experienceYears?: number
  biography?: string
  hourlyRate?: number
  location?: string
  professionalDescription?: string
}

export interface CreatePortfolioItemRequest {
  title: string
  description?: string
  projectUrl?: string
  imageUrl?: string
  completionDate?: string
}

export interface ExtendedUserProfileDto extends UserProfileDto {
  professionalProfile?: UserProfileDto['professionalProfile'] & {
    portfolioItems?: PortfolioItemDto[]
  }
}

export type {
  UserProfileDto,
  CategoryDto,
  SkillDto,
  ProfessionalSkillDetailDto,
}

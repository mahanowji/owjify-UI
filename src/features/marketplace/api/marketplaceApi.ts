import { apiClient } from '../../../lib/axios'
import type { ApiResponse, PagedResult } from '../../../types/common'
import type { AdvertisementDto, AdvertisementDetailDto, CategoryDto } from '../../professional/types/professional.types'

export interface MarketplaceFilterParams {
  searchTerm?: string
  categoryId?: string
  minPrice?: number
  maxPrice?: number
  priceType?: number
  status?: number
  isFeatured?: boolean
  sortBy?: 'newest' | 'price_asc' | 'price_desc' | 'rating'
  pageNumber?: number
  pageSize?: number
}

export const marketplaceApi = {
  // Advertisements
  getAdvertisements: (params?: MarketplaceFilterParams) =>
    apiClient.get<ApiResponse<PagedResult<AdvertisementDto>>>('/advertisements', { params }),

  getAdvertisementById: (id: string) =>
    apiClient.get<ApiResponse<AdvertisementDetailDto>>(`/advertisements/${id}`),

  getAdvertisementBySlug: (slug: string) =>
    apiClient.get<ApiResponse<AdvertisementDetailDto>>(`/advertisements/slug/${slug}`),

  // Categories
  getCategories: () =>
    apiClient.get<ApiResponse<CategoryDto[]>>('/categories'),

  // Featured Professionals
  getFeaturedProfessionals: (count = 6) =>
    apiClient.get<ApiResponse<any[]>>('/professionals/featured', { params: { count } }),

  // Toggle favorite advertisement
  toggleFavorite: (advertisementId: string) =>
    apiClient.post<ApiResponse<{ isFavorited: boolean }>>(`/favorites/advertisements/${advertisementId}`),

  // Start or get direct conversation
  startConversation: (recipientUserId: string, advertisementId?: string, initialMessage?: string) =>
    apiClient.post<ApiResponse<{ id: string }>>('/conversations', {
      recipientUserId,
      advertisementId,
      initialMessage,
    }),

  // Public Reviews on Advertisements and Specialists
  getAdvertisementReviews: (advertisementId: string, pageNumber = 1, pageSize = 10) =>
    apiClient.get<ApiResponse<PagedResult<any>>>(`/reviews/advertisement/${advertisementId}`, {
      params: { pageNumber, pageSize },
    }),

  getProfessionalReviews: (professionalProfileId: string, pageNumber = 1, pageSize = 10) =>
    apiClient.get<ApiResponse<PagedResult<any>>>(`/reviews/professional/${professionalProfileId}`, {
      params: { pageNumber, pageSize },
    }),

  // Submit direct review without booking
  submitReview: (request: {
    advertisementId?: string
    professionalProfileId?: string
    serviceRequestId?: string
    rating: number
    comment: string
    qualityRating?: number
    communicationRating?: number
    timelinessRating?: number
  }) =>
    apiClient.post<ApiResponse<any>>('/reviews', request),

  updateReview: (id: string, request: {
    rating: number
    comment: string
    qualityRating?: number
    communicationRating?: number
    timelinessRating?: number
  }) =>
    apiClient.put<ApiResponse<any>>(`/reviews/${id}`, request),

  deleteReview: (id: string) =>
    apiClient.delete<ApiResponse<any>>(`/reviews/${id}`),

  // Submit report (strictly separate from support tickets)
  submitReport: (request: {
    targetType: number
    targetId: string
    reason: string
    details: string
  }) =>
    apiClient.post<ApiResponse<any>>('/reports', request),
}

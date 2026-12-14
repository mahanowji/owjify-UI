import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { customerApi } from '../api/customerApi'
import type {
  TicketFilterParams,
  CreateCustomerTicketRequest,
  UpdateProfileRequest,
  SendMessageRequest,
  CreateConversationRequest,
  CreateServiceRequestRequest,
} from '../types/customer.types'

// Support Tickets
export function useCustomerTickets(params?: TicketFilterParams) {
  return useQuery({
    queryKey: ['customerTickets', params],
    queryFn: async () => {
      const res = await customerApi.getMyTickets(params)
      return res.data?.data || res.data
    },
  })
}

export function useCustomerTicketDetail(ticketId?: string) {
  return useQuery({
    queryKey: ['customerTicketDetail', ticketId],
    queryFn: async () => {
      if (!ticketId) return null
      const res = await customerApi.getTicketById(ticketId)
      return res.data?.data || res.data
    },
    enabled: !!ticketId,
  })
}

export function useCustomerCreateTicket() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: CreateCustomerTicketRequest) => customerApi.createTicket(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customerTickets'] })
    },
  })
}

export function useCustomerAddTicketMessage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, content }: { id: string; content: string }) =>
      customerApi.addTicketMessage(id, content),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['customerTicketDetail', variables.id] })
      queryClient.invalidateQueries({ queryKey: ['customerTickets'] })
    },
  })
}

export function useCustomerDeleteTicketMessage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ ticketId, messageId }: { ticketId: string; messageId: string }) =>
      customerApi.deleteTicketMessage(ticketId, messageId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['customerTicketDetail', variables.ticketId] })
      queryClient.invalidateQueries({ queryKey: ['customerTickets'] })
    },
  })
}

// Conversations & Messages
export function useCustomerConversations() {
  return useQuery({
    queryKey: ['customerConversations'],
    queryFn: async () => {
      const res = await customerApi.getMyConversations()
      return res.data?.data || res.data || []
    },
    refetchInterval: 5000, // Poll every 5s for live chat updates
  })
}

export function useCustomerConversationMessages(conversationId?: string) {
  return useQuery({
    queryKey: ['customerMessages', conversationId],
    queryFn: async () => {
      if (!conversationId) return { items: [], totalCount: 0 }
      const res = await customerApi.getConversationMessages(conversationId, { pageSize: 50 })
      return res.data?.data || res.data
    },
    enabled: !!conversationId,
    refetchInterval: 3000, // Fast poll active conversation
  })
}

export function useSendMessage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: SendMessageRequest) => customerApi.sendMessage(request),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['customerMessages', variables.conversationId] })
      queryClient.invalidateQueries({ queryKey: ['customerConversations'] })
    },
  })
}

export function useDeleteMessage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (messageId: string) => customerApi.deleteMessage(messageId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customerMessages'] })
      queryClient.invalidateQueries({ queryKey: ['customerConversations'] })
    },
  })
}

export function useCreateOrGetConversation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: CreateConversationRequest) => customerApi.createOrGetConversation(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customerConversations'] })
    },
  })
}

export function useMarkConversationRead() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (conversationId: string) => customerApi.markConversationAsRead(conversationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customerConversations'] })
    },
  })
}

export function useDeleteConversation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (conversationId: string) => customerApi.deleteConversation(conversationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customerConversations'] })
    },
  })
}

// Service Requests
export function useCustomerRequests(params?: { status?: number; pageNumber?: number; pageSize?: number }) {
  return useQuery({
    queryKey: ['customerRequests', params],
    queryFn: async () => {
      const res = await customerApi.getCustomerRequests(params)
      return res.data?.data || res.data
    },
  })
}

export function useCreateServiceRequest() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: CreateServiceRequestRequest) => customerApi.createServiceRequest(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customerRequests'] })
    },
  })
}

export function useCancelServiceRequest() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
      customerApi.cancelServiceRequest(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customerRequests'] })
    },
  })
}

export function useDeleteServiceRequest() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => customerApi.deleteServiceRequest(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customerRequests'] })
    },
  })
}

// Favorites
export function useCustomerFavorites() {
  return useQuery({
    queryKey: ['customerFavorites'],
    queryFn: async () => {
      const res = await customerApi.getFavoriteAdvertisements()
      return res.data?.data || res.data || []
    },
  })
}

export function useToggleFavorite() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (adId: string) => customerApi.toggleFavoriteAdvertisement(adId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customerFavorites'] })
    },
  })
}

// Reviews & Reports
export function useCustomerCreateReview() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: { serviceRequestId: string; professionalProfileId?: string; rating: number; comment: string; qualityRating?: number; communicationRating?: number; timelinessRating?: number }) =>
      customerApi.createReview(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customerRequests'] })
    },
  })
}

export function useCustomerCreateReport() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: { targetType: number; targetId: string; reason: string; details: string }) =>
      customerApi.createReport(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customerReports'] })
    },
  })
}

export function useCustomerReports(params?: { pageNumber?: number; pageSize?: number }) {
  return useQuery({
    queryKey: ['customerReports', params],
    queryFn: async () => {
      const res = await customerApi.getMyReports(params)
      return res.data?.data || res.data
    },
    refetchInterval: 5000, // Periodically check for moderator replies
  })
}

// Profile
export function useCustomerProfile() {
  return useQuery({
    queryKey: ['customerProfile'],
    queryFn: async () => {
      const res = await customerApi.getMyProfile()
      return res.data?.data || res.data
    },
  })
}

export function useCustomerUpdateProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: UpdateProfileRequest) => customerApi.updateProfile(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customerProfile'] })
    },
  })
}

export function useCustomerUpdateAvatar() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (avatarUrl: string) => customerApi.updateAvatar(avatarUrl),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customerProfile'] })
    },
  })
}

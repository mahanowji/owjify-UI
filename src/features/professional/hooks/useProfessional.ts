import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { professionalApi } from '../api/professionalApi'
import type {
  CreateAdvertisementRequest,
  UpdateAdvertisementRequest,
  SubmitVerificationRequest,
  UpdateServiceRequestStatusRequest,
  UpdateProfessionalProfileRequest,
  CreatePortfolioItemRequest,
} from '../types/professional.types'

export function useProfessionalDashboard() {
  return useQuery({
    queryKey: ['professionalDashboard'],
    queryFn: async () => {
      const res = await professionalApi.getDashboard()
      return res.data?.data || res.data
    },
  })
}

export function useProfessionalAdvertisements() {
  return useQuery({
    queryKey: ['professionalAdvertisements'],
    queryFn: async () => {
      const res = await professionalApi.getMyAdvertisements()
      return res.data?.data || res.data || []
    },
  })
}

export function useCreateAdvertisement() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: CreateAdvertisementRequest) => professionalApi.createAdvertisement(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['professionalAdvertisements'] })
      queryClient.invalidateQueries({ queryKey: ['professionalDashboard'] })
    },
  })
}

export function useUpdateAdvertisement() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, request }: { id: string; request: UpdateAdvertisementRequest }) =>
      professionalApi.updateAdvertisement(id, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['professionalAdvertisements'] })
      queryClient.invalidateQueries({ queryKey: ['professionalDashboard'] })
    },
  })
}

export function useDeleteAdvertisement() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => professionalApi.deleteAdvertisement(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['professionalAdvertisements'] })
      queryClient.invalidateQueries({ queryKey: ['professionalDashboard'] })
    },
  })
}

export function useSubmitVerification() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: SubmitVerificationRequest) => professionalApi.submitVerification(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['professionalDashboard'] })
      queryClient.invalidateQueries({ queryKey: ['professionalProfile'] })
      queryClient.invalidateQueries({ queryKey: ['currentUser'] })
    },
  })
}

export function useProfessionalRequests(params?: { status?: number; pageNumber?: number; pageSize?: number }) {
  return useQuery({
    queryKey: ['professionalRequests', params],
    queryFn: async () => {
      const res = await professionalApi.getMyRequests(params)
      return res.data?.data || res.data
    },
  })
}

export function useUpdateRequestStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, request }: { id: string; request: UpdateServiceRequestStatusRequest }) =>
      professionalApi.updateRequestStatus(id, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['professionalRequests'] })
      queryClient.invalidateQueries({ queryKey: ['professionalDashboard'] })
    },
  })
}

export function useProfessionalProfile() {
  return useQuery({
    queryKey: ['professionalProfile'],
    queryFn: async () => {
      const res = await professionalApi.getMyProfile()
      return res.data?.data || res.data
    },
  })
}

export function useUpdateProfessionalProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: UpdateProfessionalProfileRequest) =>
      professionalApi.updateProfessionalProfile(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['professionalProfile'] })
      queryClient.invalidateQueries({ queryKey: ['professionalDashboard'] })
      queryClient.invalidateQueries({ queryKey: ['currentUser'] })
    },
  })
}

export function useAddPortfolioItem() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: CreatePortfolioItemRequest) => professionalApi.addPortfolioItem(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['professionalProfile'] })
      queryClient.invalidateQueries({ queryKey: ['professionalDashboard'] })
    },
  })
}

export function useDeletePortfolioItem() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (portfolioId: string) => professionalApi.deletePortfolioItem(portfolioId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['professionalProfile'] })
      queryClient.invalidateQueries({ queryKey: ['professionalDashboard'] })
    },
  })
}

export function useCategories() {
  return useQuery({
    queryKey: ['categoriesList'],
    queryFn: async () => {
      const res = await professionalApi.getCategories()
      return res.data?.data || res.data || []
    },
  })
}

export function useProfessionalConversations() {
  return useQuery({
    queryKey: ['professionalConversations'],
    queryFn: async () => {
      const res = await professionalApi.getMyConversations()
      return res.data?.data || res.data || []
    },
    refetchInterval: 5000,
  })
}

export function useProfessionalConversationMessages(conversationId?: string) {
  return useQuery({
    queryKey: ['professionalMessages', conversationId],
    queryFn: async () => {
      if (!conversationId) return { items: [], totalCount: 0 }
      const res = await professionalApi.getConversationMessages(conversationId, { pageSize: 50 })
      return res.data?.data || res.data
    },
    enabled: !!conversationId,
    refetchInterval: 3000,
  })
}

export function useProfessionalSendMessage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: { conversationId: string; content: string; attachments?: any[] }) =>
      professionalApi.sendMessage(request),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['professionalMessages', variables.conversationId] })
      queryClient.invalidateQueries({ queryKey: ['professionalConversations'] })
    },
  })
}

export function useProfessionalDeleteMessage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (messageId: string) => professionalApi.deleteMessage(messageId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['professionalMessages'] })
      queryClient.invalidateQueries({ queryKey: ['professionalConversations'] })
    },
  })
}

export function useProfessionalMarkRead() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (conversationId: string) => professionalApi.markConversationAsRead(conversationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['professionalConversations'] })
    },
  })
}

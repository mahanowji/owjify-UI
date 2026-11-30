import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { customerApi } from '../api/customerApi'
import type {
  TicketFilterParams,
  CreateCustomerTicketRequest,
  UpdateProfileRequest,
} from '../types/customer.types'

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

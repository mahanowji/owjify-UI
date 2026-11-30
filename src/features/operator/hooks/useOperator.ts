import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { operatorApi } from '../api/operatorApi'
import type {
  TicketFilterParams,
  ReportFilterParams,
  UpdateTicketStatusRequest,
  AssignTicketRequest,
  UpdateReportStatusRequest,
  UpdateProfileRequest,
} from '../types/operator.types'

export function useOperatorDashboard() {
  return useQuery({
    queryKey: ['operatorDashboard'],
    queryFn: async () => {
      const res = await operatorApi.getDashboard()
      return res.data?.data || res.data
    },
    refetchInterval: 30000,
  })
}

export function useOperatorTickets(params?: TicketFilterParams) {
  return useQuery({
    queryKey: ['operatorTickets', params],
    queryFn: async () => {
      const res = await operatorApi.getTickets(params)
      return res.data?.data || res.data
    },
  })
}

export function useOperatorTicketDetail(id?: string) {
  return useQuery({
    queryKey: ['operatorTicketDetail', id],
    queryFn: async () => {
      if (!id) return null
      const res = await operatorApi.getTicketById(id)
      return res.data?.data || res.data
    },
    enabled: !!id,
  })
}

export function useOperatorAddTicketMessage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      request,
    }: {
      id: string
      request: { content: string; attachmentUrl?: string }
    }) => operatorApi.addTicketMessage(id, request),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['operatorTicketDetail', variables.id] })
      queryClient.invalidateQueries({ queryKey: ['operatorTickets'] })
      queryClient.invalidateQueries({ queryKey: ['operatorDashboard'] })
    },
  })
}

export function useOperatorDeleteTicketMessage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      ticketId,
      messageId,
    }: {
      ticketId: string
      messageId: string
    }) => operatorApi.deleteTicketMessage(ticketId, messageId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['operatorTicketDetail', variables.ticketId] })
      queryClient.invalidateQueries({ queryKey: ['operatorTickets'] })
    },
  })
}

export function useOperatorUpdateTicketStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      request,
    }: {
      id: string
      request: UpdateTicketStatusRequest
    }) => operatorApi.updateTicketStatus(id, request),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['operatorTicketDetail', variables.id] })
      queryClient.invalidateQueries({ queryKey: ['operatorTickets'] })
      queryClient.invalidateQueries({ queryKey: ['operatorDashboard'] })
    },
  })
}

export function useOperatorAssignTicket() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      request,
    }: {
      id: string
      request: AssignTicketRequest
    }) => operatorApi.assignTicket(id, request),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['operatorTicketDetail', variables.id] })
      queryClient.invalidateQueries({ queryKey: ['operatorTickets'] })
      queryClient.invalidateQueries({ queryKey: ['operatorDashboard'] })
    },
  })
}

export function useOperatorUnassignTicket() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => operatorApi.unassignTicket(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['operatorTicketDetail', id] })
      queryClient.invalidateQueries({ queryKey: ['operatorTickets'] })
      queryClient.invalidateQueries({ queryKey: ['operatorDashboard'] })
    },
  })
}

export function useOperatorReports(params?: ReportFilterParams) {
  return useQuery({
    queryKey: ['operatorReports', params],
    queryFn: async () => {
      const res = await operatorApi.getReports(params)
      return res.data?.data || res.data
    },
  })
}

export function useOperatorReportDetail(id?: string) {
  return useQuery({
    queryKey: ['operatorReportDetail', id],
    queryFn: async () => {
      if (!id) return null
      const res = await operatorApi.getReportById(id)
      return res.data?.data || res.data
    },
    enabled: !!id,
  })
}

export function useOperatorUpdateReportStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      request,
    }: {
      id: string
      request: UpdateReportStatusRequest
    }) => operatorApi.updateReportStatus(id, request),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['operatorReportDetail', variables.id] })
      queryClient.invalidateQueries({ queryKey: ['operatorReports'] })
      queryClient.invalidateQueries({ queryKey: ['operatorDashboard'] })
    },
  })
}

export function useOperatorProfile() {
  return useQuery({
    queryKey: ['operatorProfileMe'],
    queryFn: async () => {
      const res = await operatorApi.getMyProfile()
      return res.data?.data || res.data
    },
  })
}

export function useOperatorUpdateProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: UpdateProfileRequest) => operatorApi.updateMyProfile(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['operatorProfileMe'] })
    },
  })
}

export function useOperatorUpdateAvatar() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (avatarUrl: string) => operatorApi.updateAvatar(avatarUrl),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['operatorProfileMe'] })
    },
  })
}

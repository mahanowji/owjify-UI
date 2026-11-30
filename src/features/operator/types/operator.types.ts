import type {
  SupportTicketDto,
  SupportTicketMessageDto,
  ReportDto,
  TicketFilterParams,
  ReportFilterParams,
  TicketPriorityType,
  TicketStatusType,
  ReportStatusType,
  ReportTargetType,
  UpdateTicketStatusRequest,
  AssignTicketRequest,
  UpdateReportStatusRequest,
  UserProfileDto,
  UpdateProfileRequest,
} from '../../admin/types/admin.types'

export interface OperatorDashboardDto {
  assignedTicketsCount: number
  openTicketsCount: number
  pendingReportsCount: number
  resolvedTicketsCount: number
  totalModeratedReportsCount: number
}

export type {
  SupportTicketDto,
  SupportTicketMessageDto,
  ReportDto,
  TicketFilterParams,
  ReportFilterParams,
  TicketPriorityType,
  TicketStatusType,
  ReportStatusType,
  ReportTargetType,
  UpdateTicketStatusRequest,
  AssignTicketRequest,
  UpdateReportStatusRequest,
  UserProfileDto,
  UpdateProfileRequest,
}

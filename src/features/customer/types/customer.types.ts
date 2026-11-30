import type {
  SupportTicketDto,
  SupportTicketMessageDto,
  TicketFilterParams,
  TicketPriorityType,
  TicketStatusType,
  UserProfileDto,
  UpdateProfileRequest,
} from '../../admin/types/admin.types'

export interface CreateCustomerTicketRequest {
  subject: string
  description: string
  priority?: TicketPriorityType
}

export type {
  SupportTicketDto,
  SupportTicketMessageDto,
  TicketFilterParams,
  TicketPriorityType,
  TicketStatusType,
  UserProfileDto,
  UpdateProfileRequest,
}

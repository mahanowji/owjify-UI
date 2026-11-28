export interface ApiResponse<T = unknown> {
  success: boolean
  message: string
  data: T
  errors?: string[] | null
}

export interface PagedResult<T> {
  items: T[]
  pageNumber: number
  pageSize: number
  totalCount: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}

export interface ApiError {
  message: string
  errors?: Record<string, string[]> | string[]
}

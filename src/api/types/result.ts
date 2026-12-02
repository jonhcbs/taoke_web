export type ResultDialogType =
  | 'None'
  | 'Toast'
  | 'Dialog'
  | 'Notice'
  | 'FinalToast'
  | 'FinalDialog'

export interface ApiResult<T = unknown> {
  state: number
  success: boolean
  message?: string
  data?: T
  type?: ResultDialogType
  redirectUrl?: string | null
}

export interface JpaPage<T = unknown> {
  content: T[]
  totalElements: number
  totalPages: number
  size: number
  number: number
  empty?: boolean
  first?: boolean
  last?: boolean
}

export interface PageParams {
  page?: number
  pageSize?: number
}

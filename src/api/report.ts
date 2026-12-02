import { get, post } from './request'
import type { PageParams } from './types'

export function saveReport(data: Record<string, unknown>) {
  return post('/api/report/save', data)
}

export function listReports(params: PageParams = {}) {
  return get('/api/report/find-by-page', {
    page: params.page ?? 0,
    pageSize: params.pageSize ?? 20,
  })
}

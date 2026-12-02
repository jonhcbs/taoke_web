import { get } from './request'
import type { JpaPage, OrderItem, PageParams } from './types'

export function listAppOrders(params: PageParams = {}) {
  return get<JpaPage<OrderItem> | OrderItem[]>('/api/app/order/list', {
    page: params.page ?? 0,
    pageSize: params.pageSize ?? 20,
  })
}

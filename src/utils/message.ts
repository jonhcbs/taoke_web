import { message, Modal, notification } from 'ant-design-vue'
import type { ApiResult, ResultDialogType } from '@/api/types'

export function showApiMessage(result: Pick<ApiResult, 'message' | 'type' | 'success'>) {
  const text = result.message || (result.success ? '操作成功' : '操作失败')
  const type = (result.type || 'None') as ResultDialogType

  switch (type) {
    case 'Toast':
    case 'FinalToast':
      if (result.success) message.success(text)
      else message.error(text)
      break
    case 'Dialog':
    case 'FinalDialog':
      Modal[result.success ? 'success' : 'error']({ title: text })
      break
    case 'Notice':
      notification[result.success ? 'success' : 'error']({ message: text })
      break
    default:
      if (!result.success && text) message.error(text)
      break
  }
}

export function toastSuccess(text: string) {
  message.success(text)
}

export function toastError(text: string) {
  message.error(text)
}

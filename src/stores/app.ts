import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useAppStore = defineStore('app', () => {
  const globalLoading = ref(false)
  const primaryColor = ref('#1677ff')

  function setLoading(v: boolean) {
    globalLoading.value = v
  }

  return { globalLoading, primaryColor, setLoading }
})

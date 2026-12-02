import { onMounted, ref } from 'vue'

export function useInfiniteList<T>(
  fetcher: (page: number, pageSize: number) => Promise<T[]>,
  pageSize = 20,
) {
  const list = ref<T[]>([]) as { value: T[] }
  const page = ref(1)
  const loading = ref(false)
  const finished = ref(false)
  const error = ref<unknown>(null)

  async function loadMore(reset = false) {
    if (loading.value) return
    if (!reset && finished.value) return
    loading.value = true
    error.value = null
    try {
      if (reset) {
        page.value = 1
        finished.value = false
        list.value = []
      }
      const rows = await fetcher(page.value, pageSize)
      if (!rows || rows.length === 0) {
        finished.value = true
      } else {
        list.value = reset ? rows : [...list.value, ...rows]
        page.value += 1
        if (rows.length < pageSize) finished.value = true
      }
    } catch (e) {
      error.value = e
    } finally {
      loading.value = false
    }
  }

  async function refresh() {
    await loadMore(true)
  }

  onMounted(() => {
    loadMore(true)
  })

  return {
    list,
    page,
    loading,
    finished,
    error,
    loadMore,
    refresh,
  }
}

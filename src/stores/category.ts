import { defineStore } from 'pinia'
import { ref } from 'vue'
import { getCategories } from '@/api/dtk'
import type { CategoryItem } from '@/api/types'

export const useCategoryStore = defineStore('category', () => {
  const categorys = ref<CategoryItem[]>([])
  const loaded = ref(false)
  const loading = ref(false)

  async function loadCategories(force = false) {
    if (loaded.value && !force) return categorys.value
    loading.value = true
    try {
      const list = await getCategories()
      categorys.value = normalizeCategories(list)
      loaded.value = true
    } finally {
      loading.value = false
    }
    return categorys.value
  }

  return { categorys, loaded, loading, loadCategories }
})

function normalizeCategories(list: CategoryItem[]): CategoryItem[] {
  return (list || []).map((item) => ({
    ...item,
    cid: item.cid ?? (item as any).id,
    cname: item.cname || (item as any).name || '分类',
    subcategories: (item.subcategories || (item as any).subcategories || []) as CategoryItem[],
  }))
}

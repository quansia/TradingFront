import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Opinion } from '@/types'
import { opinionApi, PaginatedOpinions, OpinionQuery } from '@/api/opinion'
import { useAuthStore } from './auth'

export const useOpinionStore = defineStore('opinion', () => {
  const opinions = ref<Opinion[]>([])
  const total = ref(0)
  const page = ref(1)
  const pageSize = ref(10)
  const loading = ref(false)
  const error = ref<string | null>(null)

  const filter = ref<OpinionQuery>({
    status: undefined,
    weight: undefined,
    startDate: '',
    endDate: '',
    keyword: '',
    page: 1,
    pageSize: 10
  })

  const loadOpinions = async (pageNum: number = 1) => {
    const authStore = useAuthStore()
    if (!authStore.currentUser) return

    filter.value.page = pageNum
    loading.value = true
    error.value = null
    try {
      const result: PaginatedOpinions = await opinionApi.getOpinions(authStore.currentUser.id, filter.value)
      opinions.value = result.list
      total.value = result.total
      page.value = result.page
    } catch (err: any) {
      error.value = err.message || '获取意见列表失败'
    } finally {
      loading.value = false
    }
  }

  const resetFilter = () => {
    filter.value = {
      status: undefined,
      weight: undefined,
      startDate: '',
      endDate: '',
      keyword: '',
      page: 1,
      pageSize: 10
    }
    loadOpinions(1)
  }

  const addOpinion = async (data: Omit<Opinion, 'id' | 'userId' | 'createdAt' | 'status'>): Promise<Opinion | null> => {
    loading.value = true
    error.value = null
    try {
      const newOpinion = await opinionApi.createOpinion(data)
      await loadOpinions(1)
      return newOpinion
    } catch (err: any) {
      error.value = err.message || '添加意见失败'
      return null
    } finally {
      loading.value = false
    }
  }

  const updateOpinion = async (id: string, data: Partial<Opinion>): Promise<boolean> => {
    loading.value = true
    error.value = null
    try {
      await opinionApi.updateOpinion(id, data)
      await loadOpinions(page.value)
      return true
    } catch (err: any) {
      error.value = err.message || '更新意见失败'
      return false
    } finally {
      loading.value = false
    }
  }

  const deleteOpinion = async (id: string): Promise<boolean> => {
    loading.value = true
    error.value = null
    try {
      await opinionApi.deleteOpinion(id)
      const totalPages = Math.ceil((total.value - 1) / pageSize.value)
      await loadOpinions(page.value > totalPages ? 1 : page.value)
      return true
    } catch (err: any) {
      error.value = err.message || '删除意见失败'
      return false
    } finally {
      loading.value = false
    }
  }

  const toggleStatus = async (id: string) => {
    try {
      await opinionApi.toggleStatus(id)
      await loadOpinions(page.value)
    } catch (err: any) {
      error.value = err.message || '切换状态失败'
    }
  }

  const userOpinions = computed(() => opinions.value)
  const totalCount = computed(() => total.value)
  const currentPage = computed(() => page.value)
  const pageCount = computed(() => Math.ceil(total.value / pageSize.value))

  return {
    opinions,
    userOpinions,
    total,
    totalCount,
    page,
    currentPage,
    pageCount,
    pageSize,
    loading,
    error,
    filter,
    loadOpinions,
    resetFilter,
    addOpinion,
    updateOpinion,
    deleteOpinion,
    toggleStatus
  }
})
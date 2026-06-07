import type { Opinion } from '@/types'
import { apiRequest } from './request'
import { mockOpinions, createMockOpinion } from './mockData'

const USE_MOCK = true

export interface OpinionQuery {
  status?: 'pending' | 'running'
  weight?: 1 | 2 | 3 | 4 | 5
  startDate?: string
  endDate?: string
  keyword?: string
  page: number
  pageSize: number
}

export interface PaginatedOpinions {
  list: Opinion[]
  total: number
  page: number
  pageSize: number
}

export const opinionApi = {
  async getOpinions(userId: string, query: OpinionQuery): Promise<PaginatedOpinions> {
    if (USE_MOCK) {
      let all = mockOpinions.filter(o => o.userId === userId)
      if (query.status) all = all.filter(o => o.status === query.status)
      if (query.weight) all = all.filter(o => o.weight === query.weight)
      if (query.startDate) all = all.filter(o => o.startTime.slice(0, 10) >= (query.startDate as string))
      if (query.endDate) all = all.filter(o => o.startTime.slice(0, 10) <= (query.endDate as string))
      if (query.keyword) all = all.filter(o => o.content.includes(query.keyword as string))
      const total = all.length
      const start = (query.page - 1) * query.pageSize
      return { list: all.slice(start, start + query.pageSize), total, page: query.page, pageSize: query.pageSize }
    }
    return apiRequest.get<PaginatedOpinions>('/opinions', { params: { userId, ...query } })
  },

  async createOpinion(data: Omit<Opinion, 'id' | 'userId' | 'createdAt' | 'status'>): Promise<Opinion> {
    if (USE_MOCK) {
      const newOpinion = createMockOpinion({
        ...data,
        userId: 'user_001',
        status: 'pending'
      })
      mockOpinions.push(newOpinion)
      return newOpinion
    }
    return apiRequest.post<Opinion>('/opinions', data)
  },

  async updateOpinion(id: string, data: Partial<Opinion>): Promise<Opinion> {
    if (USE_MOCK) {
      const index = mockOpinions.findIndex(o => o.id === id)
      if (index !== -1) {
        mockOpinions[index] = { ...mockOpinions[index], ...data }
        return mockOpinions[index]
      }
      throw new Error('意见不存在')
    }
    return apiRequest.put<Opinion>(`/opinions/${id}`, data)
  },

  async deleteOpinion(id: string): Promise<void> {
    if (USE_MOCK) {
      const index = mockOpinions.findIndex(o => o.id === id)
      if (index !== -1) {
        mockOpinions.splice(index, 1)
        return
      }
      throw new Error('意见不存在')
    }
    return apiRequest.delete(`/opinions/${id}`)
  },

  async toggleStatus(id: string): Promise<Opinion> {
    if (USE_MOCK) {
      const opinion = mockOpinions.find(o => o.id === id)
      if (opinion) {
        opinion.status = opinion.status === 'pending' ? 'running' : 'pending'
        return opinion
      }
      throw new Error('意见不存在')
    }
    return apiRequest.post<Opinion>(`/opinions/${id}/toggle`)
  }
}
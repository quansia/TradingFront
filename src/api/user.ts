import type { User } from '@/types'
import { apiRequest } from './request'
import { mockUsers } from './mockData'

const USE_MOCK = true

export const userApi = {
  async getProfile(userId: string): Promise<User> {
    if (USE_MOCK) {
      const user = mockUsers.find(u => u.id === userId)
      if (user) return user
      throw new Error('用户不存在')
    }
    return apiRequest.get<User>(`/user/profile/${userId}`)
  },

  async updateProfile(userId: string, data: Partial<User>): Promise<User> {
    if (USE_MOCK) {
      const index = mockUsers.findIndex(u => u.id === userId)
      if (index !== -1) {
        mockUsers[index] = { ...mockUsers[index], ...data }
        return mockUsers[index]
      }
      throw new Error('用户不存在')
    }
    return apiRequest.put<User>(`/user/profile/${userId}`, data)
  },

  async updateBusinessProfile(userId: string, data: { apiKey: string; secretKey: string; passPhrase: string }): Promise<User> {
    if (USE_MOCK) {
      const index = mockUsers.findIndex(u => u.id === userId)
      if (index !== -1) {
        mockUsers[index] = {
          ...mockUsers[index],
          apiKey: data.apiKey,
          secretKey: data.secretKey,
          passPhrase: data.passPhrase
        }
        return mockUsers[index]
      }
      throw new Error('用户不存在')
    }
    return apiRequest.put<User>(`/user/profile/${userId}/business`, data)
  }
}
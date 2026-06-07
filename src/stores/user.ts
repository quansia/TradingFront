import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { User } from '@/types'
import { UserStorage } from '@/utils/storage'
import { userApi } from '@/api/user'

export const useUserStore = defineStore('user', () => {
  const profile = ref<User | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  const loadProfile = (user: User) => {
    profile.value = user
    UserStorage.setUser(user)
  }

  const updateProfile = async (data: Partial<User>): Promise<boolean> => {
    loading.value = true
    error.value = null
    try {
      if (!profile.value) return false
      const updatedUser = await userApi.updateProfile(profile.value.id, data)
      profile.value = updatedUser
      UserStorage.setUser(updatedUser)
      return true
    } catch (err: any) {
      error.value = err.message || '更新失败'
      return false
    } finally {
      loading.value = false
    }
  }

  const updateBusinessProfile = async (data: { apiKey: string; secretKey: string; passPhrase: string }): Promise<boolean> => {
    loading.value = true
    error.value = null
    try {
      if (!profile.value) return false
      const updatedUser = await userApi.updateBusinessProfile(profile.value.id, data)
      profile.value = updatedUser
      UserStorage.setUser(updatedUser)
      return true
    } catch (err: any) {
      error.value = err.message || '更新失败'
      return false
    } finally {
      loading.value = false
    }
  }

  return {
    profile,
    loading,
    error,
    loadProfile,
    updateProfile,
    updateBusinessProfile
  }
})
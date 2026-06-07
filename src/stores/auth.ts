import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { User, AuthCredentials, RegisterData } from '@/types'
import { AuthStorage, UserStorage } from '@/utils/storage'
import { authApi, type AuthResponse } from '@/api/auth'

export const useAuthStore = defineStore('auth', () => {
  const isAuthenticated = ref(false)
  const currentUser = ref<User | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  const init = () => {
    const token = AuthStorage.getToken()
    const user = UserStorage.getUser()
    if (token && user) {
      isAuthenticated.value = true
      currentUser.value = user
    }
  }

  const login = async (credentials: AuthCredentials): Promise<boolean> => {
    loading.value = true
    error.value = null
    try {
      const response: AuthResponse = await authApi.login(credentials)
      AuthStorage.setToken(response.token)
      UserStorage.setUser(response.user)
      currentUser.value = response.user
      isAuthenticated.value = true
      return true
    } catch (err: any) {
      error.value = err.message || '登录失败'
      return false
    } finally {
      loading.value = false
    }
  }

  const register = async (data: RegisterData): Promise<{ success: boolean; user?: User; error?: string }> => {
    loading.value = true
    error.value = null
    try {
      const response: AuthResponse = await authApi.register(data)
      AuthStorage.setToken(response.token)
      UserStorage.setUser(response.user)
      currentUser.value = response.user
      isAuthenticated.value = true
      return { success: true, user: response.user }
    } catch (err: any) {
      error.value = err.message || '注册失败'
      return { success: false, error: err.message || '注册失败' }
    } finally {
      loading.value = false
    }
  }

  const logout = async () => {
    try {
      await authApi.logout()
    } catch {
      // ignore logout API errors
    }
    AuthStorage.removeToken()
    UserStorage.removeUser()
    isAuthenticated.value = false
    currentUser.value = null
  }

  const isBusinessProfileComplete = (): boolean => {
    if (!currentUser.value) return false
    return !!(currentUser.value.apiKey && currentUser.value.secretKey && currentUser.value.passPhrase)
  }

  return {
    isAuthenticated,
    currentUser,
    loading,
    error,
    init,
    login,
    register,
    logout,
    isBusinessProfileComplete
  }
})
import type { User } from '@/types'
import { apiRequest } from './request'
import { mockUsers, createMockUser } from './mockData'

export interface LoginRequest {
  username: string
  password: string
}

export interface RegisterRequest {
  username: string
  email: string
  password: string
}

export interface AuthResponse {
  token: string
  user: User
}

const USE_MOCK = true

export const authApi = {
  async login(data: LoginRequest): Promise<AuthResponse> {
    if (USE_MOCK) {
      const user = mockUsers.find(u => u.username === data.username && u.password === data.password)
      if (user) {
        return { token: user.id, user }
      }
      throw new Error('用户名或密码错误')
    }
    return apiRequest.post<AuthResponse>('/auth/login', data)
  },

  async register(data: RegisterRequest): Promise<AuthResponse> {
    if (USE_MOCK) {
      if (mockUsers.some(u => u.username === data.username)) {
        throw new Error('用户名已存在')
      }
      if (mockUsers.some(u => u.email === data.email)) {
        throw new Error('邮箱已被注册')
      }
      const newUser = createMockUser({
        username: data.username,
        email: data.email,
        password: data.password,
        apiKey: '',
        secretKey: '',
        passPhrase: ''
      })
      mockUsers.push(newUser)
      return { token: newUser.id, user: newUser }
    }
    return apiRequest.post<AuthResponse>('/auth/register', data)
  },

  async logout(): Promise<void> {
    if (USE_MOCK) {
      return
    }
    return apiRequest.post('/auth/logout')
  },

  async validateToken(): Promise<User> {
    if (USE_MOCK) {
      const token = localStorage.getItem('aibc_exchange_auth_token')
      const user = mockUsers.find(u => u.id === token)
      if (user) return user
      throw new Error('Token无效')
    }
    return apiRequest.get<User>('/auth/validate')
  }
}